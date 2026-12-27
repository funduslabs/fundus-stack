import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { awaitQueuedRelationships } from "../../../services/awaitQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { ISyncEnabledProductsArgs } from "../interfaces/ISyncEnabledProductsArgs.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { enableProducts } from "./enableProducts.ts";
import { queueEnabledRelationships } from "./queueEnabledRelationships.ts";
import { queueServiceGrants } from "./queueServiceGrants.ts";
import { relationshipsOfProducts } from "./relationshipsOfProducts.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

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
 * service accounts and teams given them before they became people-only, and
 * restores the role permissions whose changes the outbox gave up. What the tenants hold of a product that
 * is no longer installed goes in `refreshProducts`.
 *
 * It never writes to SpiceDB directly. Per tenant it holds
 * `lockTenantProducts` while it reads the rows and queues the changes, as an
 * operator who enables or disables a product does, so a replica that
 * starts at the same moment cannot set again what an operator just removed:
 * the outbox applies the changes of a tenant in the order they were queued.
 * A tenant that is deleted or being deleted is left alone, so nothing of it
 * comes back.
 * It returns when each tenant's queue is applied (`awaitQueuedRelationships`,
 * which waits as long as the queue gets shorter), so `GET /api/platform/v1/health/ready` means
 * that SpiceDB is complete.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenants and the steps of tenancy and access.
 * @returns Nothing, or why a tenant could not be brought together.
 */
export async function syncEnabledProducts(
  context: IWorkContext,
  input: ISyncEnabledProductsArgs,
): Promise<IResult<void, IRequestError>> {
  const found = await relationshipsOfProducts(useProductRegistry().products);
  if (!found.isOk) return found;
  const queue = [...input.tenantIds];
  const worker = async (): Promise<IResult<void, IRequestError>> => {
    for (let tenantId = queue.shift(); tenantId !== undefined; tenantId = queue.shift()) {
      await withTenantTransaction(context, {
        tenantId,
        work: (transaction) => syncTenant(transaction, { ...input, held: found.value.get(tenantId) }),
      });
      if (!(await awaitQueuedRelationships(context, tenantId))) {
        return err(internalError(`The relationships of the products of tenant ${tenantId} are not applied.`));
      }
    }
    return ok(undefined);
  };
  const synced = await Promise.all(Array.from({ length: TENANT_CONCURRENCY }, worker));
  return synced.find((result) => !result.isOk) ?? ok(undefined);
}

/** Enables, reads and queues the products of one tenant in its transaction, unless it may not be changed. */
async function syncTenant(
  transaction: ITenantTransaction,
  input: ISyncEnabledProductsArgs & { readonly held: ReadonlySet<string> | undefined },
): Promise<void> {
  if (!(await input.isTenantChangeable(transaction))) return;
  const installed = useProductRegistry().products.map((product) => product.slug);
  await lockTenantProducts(transaction);
  if (usePlatformConfig().operators.length === 0) {
    await enableProducts(transaction, { products: installed, actor: START_ACTOR });
  }
  const rows = await findEnabledProducts(transaction);
  const enabled = rows.map((row) => row.product).filter((slug) => installed.includes(slug));
  const disabled = installed.filter((slug) => !enabled.includes(slug) && input.held?.has(slug) === true);
  await input.dropNonPersonAssignments({ transaction });
  await input.restoreRolePermissions({ transaction });
  await queueServiceGrants(transaction);
  await queueEnabledRelationships(transaction, { enabled, disabled });
  await reserveQueuedRelationships(transaction);
}
