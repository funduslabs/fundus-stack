import type { DatabaseContext } from "../../../shared/database/index.ts";
import type { StoredProduct } from "../interfaces/StoredProduct.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Stores the outcome of reading a product's manifest, replacing the earlier one.
 */
export async function storeProduct(context: DatabaseContext, input: StoredProduct): Promise<void> {
  await context.database
    .insert(registryProduct)
    .values(input)
    .onConflictDoUpdate({
      target: registryProduct.slug,
      set: { status: input.status, manifest: input.manifest, checkedAt: input.checkedAt },
    });
}
