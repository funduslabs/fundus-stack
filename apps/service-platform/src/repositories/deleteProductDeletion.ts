import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Forgets that a product of the transaction's tenant waits to have its data
 * deleted, its confirmation with it: when it is enabled again, or once its
 * data is deleted.
 */
export async function deleteProductDeletion(
  transaction: TenantTransaction,
  input: ProductSlugInput,
): Promise<void> {
  await transaction.database
    .delete(registryProductDeletion)
    .where(
      and(
        eq(registryProductDeletion.tenantId, transaction.tenantId),
        eq(registryProductDeletion.product, input.product),
      ),
    );
}
