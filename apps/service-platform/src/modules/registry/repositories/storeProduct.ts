import type { IStoredProduct } from "../interfaces/IStoredProduct.ts";
import type { IRegistryTransaction } from "../interfaces/IRegistryTransaction.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Stores the outcome of reading a product's manifest, replacing the earlier one.
 *
 * @param transaction - The registry transaction to write in.
 * @param input - The product's slug, status, reason and manifest to store.
 */
export async function storeProduct(transaction: IRegistryTransaction, input: IStoredProduct): Promise<void> {
  await transaction.database
    .insert(registryProduct)
    .values(input)
    .onConflictDoUpdate({
      target: registryProduct.slug,
      set: {
        status: input.status,
        manifest: input.manifest,
        reason: input.reason,
        checkedAt: input.checkedAt,
      },
    });
}
