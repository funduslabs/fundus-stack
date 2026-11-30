import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseIdInput } from "../interfaces/LicenseIdInput.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Finds a license of the transaction's tenant by id.
 */
export async function findLicenseById(
  transaction: TenantTransaction,
  input: LicenseIdInput,
): Promise<License | undefined> {
  const [license] = await transaction.database
    .select()
    .from(registryLicense)
    .where(and(eq(registryLicense.tenantId, transaction.tenantId), eq(registryLicense.id, input.licenseId)))
    .limit(1);
  return license;
}
