import { inArray } from "drizzle-orm";
import type { DatabaseContext } from "../../../interfaces/DatabaseContext.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Records that operators were reminded now of these tenants; their resources
 * do not change.
 */
export async function updateDeletionRemindedAt(
  context: DatabaseContext,
  tenantIds: readonly string[],
): Promise<void> {
  if (tenantIds.length === 0) return;
  await useDatabase()
    .update(tenancyTenant)
    .set({ deletionRemindedAt: new Date() })
    .where(inArray(tenancyTenant.id, [...tenantIds]));
}
