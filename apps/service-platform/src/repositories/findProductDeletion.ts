import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IProductDeletion } from "../interfaces/IProductDeletion.ts";
import type { IProductSlug } from "../interfaces/IProductSlug.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Finds the record of a disabled product of the transaction's tenant whose
 * data waits to be deleted.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The slug of the product.
 * @returns The record, or `undefined` when no deletion of the product is pending.
 */
export async function findProductDeletion(
  transaction: ITenantTransaction,
  input: IProductSlug,
): Promise<IProductDeletion | undefined> {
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
