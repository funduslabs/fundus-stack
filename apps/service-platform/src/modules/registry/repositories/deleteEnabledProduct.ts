import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EnabledProduct } from "../../../interfaces/EnabledProduct.ts";
import type { ProductSlugInput } from "../../../interfaces/ProductSlugInput.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Disables a product for the transaction's tenant. Returns the deleted
 * row, or `undefined` when the product was not enabled.
 */
export async function deleteEnabledProduct(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<EnabledProduct | undefined> {
  const [row] = await transaction.database
    .delete(registryEnabledProduct)
    .where(
      and(
        eq(registryEnabledProduct.tenantId, transaction.tenantId),
        eq(registryEnabledProduct.product, input.product),
      ),
    )
    .returning();
  return row;
}
