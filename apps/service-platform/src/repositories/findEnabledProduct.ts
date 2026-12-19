import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../interfaces/IEnabledProduct.ts";
import type { IProductSlug } from "../interfaces/IProductSlug.ts";
import { registryEnabledProduct } from "../tables/registryEnabledProduct.ts";

/**
 * Finds the row that enables a product for the transaction's tenant.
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
