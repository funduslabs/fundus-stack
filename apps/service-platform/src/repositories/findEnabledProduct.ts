import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { EnabledProduct } from "../interfaces/EnabledProduct.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import { registryEnabledProduct } from "../tables/registryEnabledProduct.ts";

/**
 * Finds the row that enables a product for the transaction's tenant.
 */
export async function findEnabledProduct(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<EnabledProduct | undefined> {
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
