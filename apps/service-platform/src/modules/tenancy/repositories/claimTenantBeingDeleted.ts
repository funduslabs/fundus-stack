import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TenantBeingDeleted } from "../interfaces/TenantBeingDeleted.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Reads and locks the transaction's tenant for its final deletion, only while
 * it is `being_deleted`. `undefined` when it is not, or when another
 * transaction holds it (another replica deletes it).
 */
export async function claimTenantBeingDeleted(
  transaction: TenantTransaction,
): Promise<TenantBeingDeleted | undefined> {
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
