import { eq } from "drizzle-orm";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import { registryProduct } from "../tables/registryProduct.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * The last manifest of a product that fitted, or `undefined`.
 *
 * @param input - The slug of the product.
 * @returns The stored manifest, or `undefined` when none was stored for the product.
 */
export async function findStoredManifest(input: {
  readonly product: string;
}): Promise<IFundusManifest | undefined> {
  const [row] = await useDatabase()
    .select({ manifest: registryProduct.manifest })
    .from(registryProduct)
    .where(eq(registryProduct.slug, input.product))
    .limit(1);
  return row?.manifest ?? undefined;
}
