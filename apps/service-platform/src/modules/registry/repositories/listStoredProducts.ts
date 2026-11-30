import type { DatabaseContext } from "../../../shared/database/index.ts";
import type { StoredProduct } from "../interfaces/StoredProduct.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Reads what the registry stored about every product (`registry_product`
 * has no row-level security).
 */
export function listStoredProducts(context: DatabaseContext): Promise<StoredProduct[]> {
  return context.database.select().from(registryProduct);
}
