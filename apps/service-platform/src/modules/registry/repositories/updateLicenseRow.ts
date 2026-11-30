import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { UpdateLicenseRowInput } from "../interfaces/UpdateLicenseRowInput.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Writes changed values of a license and its `updated_at`.
 */
export async function updateLicenseRow(
  transaction: TenantTransaction,
  input: UpdateLicenseRowInput,
): Promise<License> {
  const [license] = await transaction.database
    .update(registryLicense)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(registryLicense.tenantId, transaction.tenantId), eq(registryLicense.id, input.licenseId)))
    .returning();
  if (license === undefined) throw new Error(`The license ${input.licenseId} vanished.`);
  return license;
}
