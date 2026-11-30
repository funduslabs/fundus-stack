import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { LicenseIdInput } from "../interfaces/LicenseIdInput.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Records that `license.data_purge_due` was emitted for a license's
 * current expiry. Bookkeeping of the sweeper: the license resource does
 * not change, so neither does `updated_at` (nor its `ETag`).
 */
export async function markDataPurgeDue(transaction: TenantTransaction, input: LicenseIdInput): Promise<void> {
  await transaction.database
    .update(registryLicense)
    .set({ dataPurgeDueAt: new Date() })
    .where(and(eq(registryLicense.tenantId, transaction.tenantId), eq(registryLicense.id, input.licenseId)));
}
