import type { IStoredProduct } from "../interfaces/IStoredProduct.ts";
import type { IRegistryTransaction } from "../interfaces/IRegistryTransaction.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Reads what the registry stored about every product (`registry_product`
 * has no row-level security).
 *
 * @param transaction - The registry transaction to read in.
 * @returns The stored row of every product, in no particular order.
 */
export function listStoredProducts(transaction: IRegistryTransaction): Promise<IStoredProduct[]> {
  return transaction.database.select().from(registryProduct);
}
