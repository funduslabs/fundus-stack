import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../../../interfaces/IEnabledProduct.ts";
import type { IProductSlug } from "../../../interfaces/IProductSlug.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Disables a product for the transaction's tenant. Returns the deleted
 * row, or `undefined` when the product was not enabled.
 *
 * @param transaction - The transaction of the tenant to disable the product for.
 * @param input - The slug of the product to disable.
 * @returns The deleted row, or `undefined` when the product was not enabled.
 */
export async function deleteEnabledProduct(
  transaction: ITenantTransaction,
  input: IProductSlug,
): Promise<IEnabledProduct | undefined> {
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
