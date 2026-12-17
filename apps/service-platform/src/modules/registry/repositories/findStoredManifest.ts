import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/** The last manifest of a product that fitted, or `undefined`. */
export async function findStoredManifest(
  context: DatabaseContext,
  input: { readonly product: string },
): Promise<ProductManifest | undefined> {
  const [row] = await context.database
    .select({ manifest: registryProduct.manifest })
    .from(registryProduct)
    .where(eq(registryProduct.slug, input.product))
    .limit(1);
  return row?.manifest ?? undefined;
}
