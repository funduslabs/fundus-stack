import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../interfaces/IEnabledProduct.ts";
import type { IProductSlug } from "../interfaces/IProductSlug.ts";
import { registryEnabledProduct } from "../tables/registryEnabledProduct.ts";

/**
 * Finds the row that enables a product for the transaction's tenant.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The slug of the product.
 * @returns The row, or `undefined` when the product is not enabled for the tenant.
 */
export async function findEnabledProduct(
  transaction: ITenantTransaction,
  input: IProductSlug,
): Promise<IEnabledProduct | undefined> {
  const [row] = await transaction.database
    .select()
    .from(registryEnabledProduct)
    .where(
      and(
        eq(registryEnabledProduct.tenantId, transaction.tenantId),
        eq(registryEnabledProduct.product, input.product),
      ),
    )
    .limit(1);
  return row;
}
