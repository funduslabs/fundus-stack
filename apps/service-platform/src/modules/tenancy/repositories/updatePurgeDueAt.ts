import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Records that `platform.tenant.purge_due` was emitted now; the tenant's
 * resource does not change.
 *
 * @param transaction - The transaction of the tenant being deleted.
 * @param purgeDueAt - When the event was emitted.
 */
export async function updatePurgeDueAt(transaction: ITenantTransaction, purgeDueAt: Date): Promise<void> {
  await transaction.database
    .update(tenancyTenant)
    .set({ purgeDueAt })
    .where(eq(tenancyTenant.id, transaction.tenantId));
}
