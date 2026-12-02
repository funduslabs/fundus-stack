import type { StoredProduct } from "../interfaces/StoredProduct.ts";
import type { RegistryTransaction } from "../interfaces/RegistryTransaction.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Reads what the registry stored about every product (`registry_product`
 * has no row-level security).
 */
export function listStoredProducts(transaction: RegistryTransaction): Promise<StoredProduct[]> {
  return transaction.database.select().from(registryProduct);
}
