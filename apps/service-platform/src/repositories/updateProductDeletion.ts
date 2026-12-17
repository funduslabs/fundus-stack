import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ProductDeletionChanges } from "../interfaces/ProductDeletionChanges.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/** Changes the record of a product of the transaction's tenant that waits to have its data deleted. */
export async function updateProductDeletion(
  transaction: TenantTransaction,
  input: ProductSlugInput & { readonly changes: ProductDeletionChanges },
): Promise<void> {
  await transaction.database
    .update(registryProductDeletion)
    .set(input.changes)
    .where(
      and(
        eq(registryProductDeletion.tenantId, transaction.tenantId),
        eq(registryProductDeletion.product, input.product),
      ),
    );
}
