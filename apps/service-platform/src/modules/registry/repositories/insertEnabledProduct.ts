import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../../../interfaces/IEnabledProduct.ts";
import type { IProductSlug } from "../../../interfaces/IProductSlug.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Enables a product for the transaction's tenant. Returns the new row, or
 * `undefined` when the product was enabled already.
 *
 * @param transaction - The transaction of the tenant to enable the product for.
 * @param input - The slug of the product to enable.
 * @returns The new row, or `undefined` when the product was enabled already.
 */
export async function insertEnabledProduct(
  transaction: ITenantTransaction,
  input: IProductSlug,
): Promise<IEnabledProduct | undefined> {
  const [row] = await transaction.database
    .insert(registryEnabledProduct)
    .values({ tenantId: transaction.tenantId, product: input.product })
    .onConflictDoNothing()
    .returning();
  return row;
}
