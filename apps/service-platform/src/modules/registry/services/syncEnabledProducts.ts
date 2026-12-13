import { type Relationship, writeRelationships } from "@funduslabs/authz";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { toEnabledRelationship } from "../mappers/toEnabledRelationship.ts";
import type { SyncEnabledProductsInput } from "../interfaces/SyncEnabledProductsInput.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { enableProducts } from "./enableProducts.ts";

/** The actor of the events of what the platform enables at its start. */
const START_ACTOR = { type: "system", id: "platform" } as const;

/** Relationships written to SpiceDB in one call. */
const WRITE_BATCH_SIZE = 500;

/**
 * Brings the tenants' enabled products and SpiceDB together after the
 * products and the schema are read, at the start of this replica: a
 * platform without operators is self-hosted, so it enables every installed
 * product for every tenant (`Product enablement.md`); then it writes the
 * relationship `tenant#enabled_<namespace>` of every enabled product that
 * is installed, which also restores them after the schema changed. A
 * product that is no longer installed keeps its row, so enabling it again
 * restores its data.
 */
export async function syncEnabledProducts(
  context: ApplicationContext,
  input: SyncEnabledProductsInput,
): Promise<void> {
  const installed = context.registry.products.map((product) => product.slug);
  const selfHosted = context.config.operators.length === 0;
  let pending: Relationship[] = [];
  for (const tenantId of input.tenantIds) {
    const enabled = selfHosted
      ? await enableProducts(context, { tenantId, products: installed, actor: START_ACTOR })
      : await withTenantTransaction(context, {
          tenantId,
          work: (transaction) => findEnabledProducts(transaction),
        });
    for (const row of enabled) {
      if (installed.includes(row.product))
        pending.push(toEnabledRelationship({ tenantId, product: row.product }));
    }
    if (pending.length >= WRITE_BATCH_SIZE) {
      await write(context, pending);
      pending = [];
    }
  }
  await write(context, pending);
}

/** Writes relationships to SpiceDB, none when there are none. */
async function write(context: ApplicationContext, relationships: readonly Relationship[]): Promise<void> {
  if (relationships.length === 0) return;
  await writeRelationships(context, {
    updates: relationships.map((relationship) => ({ operation: "touch" as const, relationship })),
  });
}
