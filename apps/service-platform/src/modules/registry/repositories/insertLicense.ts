import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { NewLicense } from "../interfaces/NewLicense.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Inserts a license into the transaction's tenant; `undefined` when the
 * tenant already has one for the product.
 */
export async function insertLicense(
  transaction: TenantTransaction,
  input: NewLicense,
): Promise<License | undefined> {
  const [license] = await transaction.database
    .insert(registryLicense)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return license;
}
