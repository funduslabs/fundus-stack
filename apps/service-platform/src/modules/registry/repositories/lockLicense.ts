import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseIdInput } from "../interfaces/LicenseIdInput.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Finds a license of the transaction's tenant and locks it until the
 * transaction ends, so a change compares and writes the same version.
 */
export async function lockLicense(
  transaction: TenantTransaction,
  input: LicenseIdInput,
): Promise<License | undefined> {
  const [license] = await transaction.database
    .select()
    .from(registryLicense)
    .where(and(eq(registryLicense.tenantId, transaction.tenantId), eq(registryLicense.id, input.licenseId)))
    .limit(1)
    .for("update");
  return license;
}
