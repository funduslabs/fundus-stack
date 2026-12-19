import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITenantBeingDeleted } from "../interfaces/ITenantBeingDeleted.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Reads and locks the transaction's tenant for its final deletion, only while
 * it is `being_deleted`. `undefined` when it is not, or when another
 * transaction holds it (another replica deletes it).
 *
 * @param transaction - The transaction of the tenant to delete, which then holds the lock.
 * @returns When the tenant was marked and its purge became due, or `undefined`.
 */
export async function claimTenantBeingDeleted(
  transaction: ITenantTransaction,
): Promise<ITenantBeingDeleted | undefined> {
  const [tenant] = await transaction.database
    .select({
      markedForDeletionAt: tenancyTenant.markedForDeletionAt,
      purgeDueAt: tenancyTenant.purgeDueAt,
    })
    .from(tenancyTenant)
    .where(and(eq(tenancyTenant.id, transaction.tenantId), eq(tenancyTenant.status, "being_deleted")))
    .limit(1)
    .for("update", { skipLocked: true });
  return tenant;
}
