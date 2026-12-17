import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EnabledProduct } from "../../../interfaces/EnabledProduct.ts";
import type { ProductSlugInput } from "../../../interfaces/ProductSlugInput.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Enables a product for the transaction's tenant. Returns the new row, or
 * `undefined` when the product was enabled already.
 */
export async function insertEnabledProduct(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<EnabledProduct | undefined> {
  const [row] = await transaction.database
    .insert(registryEnabledProduct)
    .values({ tenantId: transaction.tenantId, product: input.product })
    .onConflictDoNothing()
    .returning();
  return row;
}
