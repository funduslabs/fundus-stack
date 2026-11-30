import { type DatabaseContext, withTenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";
import { findLicenseByProduct } from "../repositories/findLicenseByProduct.ts";

/**
 * The license a tenant holds for a product, in any status, or `undefined`.
 * Used by the proxy, product credentials and the assignment of product
 * permissions.
 */
export function readTenantLicense(
  context: DatabaseContext,
  input: TenantProductInput,
): Promise<License | undefined> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findLicenseByProduct(transaction, { product: input.product }),
  });
}
