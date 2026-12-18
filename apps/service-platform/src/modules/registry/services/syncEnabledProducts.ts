import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { awaitQueuedRelationships } from "../../../services/awaitQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { SyncEnabledProductsInput } from "../interfaces/SyncEnabledProductsInput.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { enableProducts } from "./enableProducts.ts";
import { queueEnabledRelationships } from "./queueEnabledRelationships.ts";
import { queueServiceGrants } from "./queueServiceGrants.ts";
import { relationshipsOfProducts } from "./relationshipsOfProducts.ts";

/** The actor of the events of what the platform enables at its start. */
const START_ACTOR = { type: "system" } as const;

/** Tenants worked on at once, below the size of the connection pool. */
const TENANT_CONCURRENCY = 6;

/**
 * Brings the tenants' enabled products and SpiceDB together after the
 * products and the schema are read, at the start of this replica: a
 * platform without operators is self-hosted, so it enables every installed
 * product for every tenant (`Product enablement.md`); then, per tenant, it
 * queues in the outbox the relationships `tenant#enabled_<namespace>` and
 * `tenant#member` of the service account of every enabled product that is
 * installed (the account of a service of the installation is a subject in
 * every tenant that has its product enabled), which also restores them
 * after the schema changed, and the deletion of those of an installed
 * product that has no row for the tenant (a disable whose relationships
 * were not removed). It also queues the permissions of services of every
 * installed product, enabled or not (`queueServiceGrants`), so a tenant that
 * existed before has them, and takes the people-only permissions from the
 * service accounts and teams given them before they became people-only. A product that is no longer installed keeps its row,
 * so enabling it again restores its data.
 *
 * It never writes to SpiceDB directly. Per tenant it holds
 * `lockTenantProducts` while it reads the rows and queues the changes, as an
 * operator who enables or disables a product does, so a replica that
 * starts at the same moment cannot set again what an operator just removed:
 * the outbox applies the changes of a tenant in the order they were queued.
 * A tenant that is deleted or being deleted is left alone, so nothing of it
 * comes back.
 * It returns when each tenant's queue is applied (`awaitQueuedRelationships`,
 * which waits as long as the queue gets shorter), so `/health/ready` means
 * that SpiceDB is complete.
 */
export async function syncEnabledProducts(
  context: ApplicationContext,
  input: SyncEnabledProductsInput,
): Promise<void> {
  const products = context.registry.products;
  const installed = products.map((product) => product.slug);
  const selfHosted = context.config.operators.length === 0;
  const found = await relationshipsOfProducts(context, products);
  const queue = [...input.tenantIds];
  const worker = async (): Promise<void> => {
    for (let tenantId = queue.shift(); tenantId !== undefined; tenantId = queue.shift()) {
      await withTenantTransaction(context, {
        tenantId,
        work: async (transaction) => {
          if (!(await input.isTenantChangeable(transaction))) return;
          await lockTenantProducts(transaction);
          if (selfHosted) await enableProducts(transaction, { products: installed, actor: START_ACTOR });
          const rows = await findEnabledProducts(transaction);
          const enabled = rows.map((row) => row.product).filter((slug) => installed.includes(slug));
          const held = found.get(tenantId);
          const disabled = installed.filter((slug) => !enabled.includes(slug) && held?.has(slug) === true);
          await input.dropNonPersonAssignments(context, { transaction });
          await queueServiceGrants(context, transaction);
          await queueEnabledRelationships(transaction, { enabled, disabled });
          await reserveQueuedRelationships(transaction);
        },
      });
      if (!(await awaitQueuedRelationships(context, tenantId)))
        throw new Error(`The relationships of the products of tenant ${tenantId} are not applied.`);
    }
  };
  await Promise.all(Array.from({ length: TENANT_CONCURRENCY }, worker));
}
