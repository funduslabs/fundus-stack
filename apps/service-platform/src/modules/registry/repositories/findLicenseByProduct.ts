import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Finds the license of the transaction's tenant for a product.
 */
export async function findLicenseByProduct(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<License | undefined> {
  const [license] = await transaction.database
    .select()
    .from(registryLicense)
    .where(
      and(eq(registryLicense.tenantId, transaction.tenantId), eq(registryLicense.product, input.product)),
    )
    .limit(1);
  return license;
}
