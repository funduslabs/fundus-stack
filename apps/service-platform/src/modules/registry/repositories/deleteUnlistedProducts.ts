import { notInArray } from "drizzle-orm";
import type { IRegistryTransaction } from "../interfaces/IRegistryTransaction.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Deletes what the registry stored about products that no replica lists in
 * its `fundus.config.yaml` any more.
 *
 * @param transaction - The registry transaction to delete in.
 * @param slugs - The slugs of the products still registered, whose rows stay; none deletes every row.
 */
export async function deleteUnlistedProducts(
  transaction: IRegistryTransaction,
  slugs: readonly string[],
): Promise<void> {
  await transaction.database
    .delete(registryProduct)
    .where(slugs.length === 0 ? undefined : notInArray(registryProduct.slug, [...slugs]));
}
