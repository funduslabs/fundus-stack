import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IProductSlug } from "../interfaces/IProductSlug.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Forgets that a product of the transaction's tenant waits to have its data
 * deleted, its confirmation with it: when it is enabled again, or once its
 * data is deleted.
 *
 * @param transaction - The tenant transaction the row is deleted in.
 * @param input - The slug of the product whose pending deletion is forgotten.
 */
export async function deleteProductDeletion(
  transaction: ITenantTransaction,
  input: IProductSlug,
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
