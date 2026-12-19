import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IProductDeletionChanges } from "../interfaces/IProductDeletionChanges.ts";
import type { IProductSlug } from "../interfaces/IProductSlug.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Changes the record of a product of the transaction's tenant that waits to have its data deleted.
 *
 * @param transaction - The tenant transaction the record is updated in.
 * @param input - The slug of the product and the changes to write.
 */
export async function updateProductDeletion(
  transaction: ITenantTransaction,
  input: IProductSlug & { readonly changes: IProductDeletionChanges },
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
