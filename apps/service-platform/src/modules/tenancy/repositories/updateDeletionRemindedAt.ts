import { inArray } from "drizzle-orm";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";

/**
 * Records that operators were reminded now of these tenants; their resources
 * do not change.
 *
 * @param database - The open transaction to write in.
 * @param tenantIds - The tenants named in the reminder; none is a no-op.
 */
export async function updateDeletionRemindedAt(
  database: IPlatformTransaction,
  tenantIds: readonly string[],
): Promise<void> {
  if (tenantIds.length === 0) return;
  await database
    .update(tenancyTenant)
    .set({ deletionRemindedAt: new Date() })
    .where(inArray(tenancyTenant.id, [...tenantIds]));
}
