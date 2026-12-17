import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ProductDeletion } from "../interfaces/ProductDeletion.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Finds the record of a disabled product of the transaction's tenant whose
 * data waits to be deleted.
 */
export async function findProductDeletion(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<ProductDeletion | undefined> {
  const [row] = await transaction.database
    .select()
    .from(registryProductDeletion)
    .where(
      and(
        eq(registryProductDeletion.tenantId, transaction.tenantId),
        eq(registryProductDeletion.product, input.product),
      ),
    )
    .limit(1);
  return row;
}
