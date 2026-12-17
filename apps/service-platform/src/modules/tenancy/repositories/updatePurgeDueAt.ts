import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Records that `platform.tenant.purge_due` was emitted now; the tenant's
 * resource does not change.
 */
export async function updatePurgeDueAt(transaction: TenantTransaction, purgeDueAt: Date): Promise<void> {
  await transaction.database
    .update(tenancyTenant)
    .set({ purgeDueAt })
    .where(eq(tenancyTenant.id, transaction.tenantId));
}
