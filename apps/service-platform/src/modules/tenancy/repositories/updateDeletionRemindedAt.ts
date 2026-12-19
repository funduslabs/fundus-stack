import { inArray } from "drizzle-orm";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Records that operators were reminded now of these tenants; their resources
 * do not change.
 *
 * @param tenantIds - The tenants named in the reminder; none is a no-op.
 */
export async function updateDeletionRemindedAt(tenantIds: readonly string[]): Promise<void> {
  if (tenantIds.length === 0) return;
  await useDatabase()
    .update(tenancyTenant)
    .set({ deletionRemindedAt: new Date() })
    .where(inArray(tenancyTenant.id, [...tenantIds]));
}
