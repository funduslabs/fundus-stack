import { eq } from "drizzle-orm";
import type { IProductManifest } from "../../../interfaces/IProductManifest.ts";
import { registryProduct } from "../tables/registryProduct.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/** The last manifest of a product that fitted, or `undefined`. */
export async function findStoredManifest(input: {
  readonly product: string;
}): Promise<IProductManifest | undefined> {
  const [row] = await useDatabase()
    .select({ manifest: registryProduct.manifest })
    .from(registryProduct)
    .where(eq(registryProduct.slug, input.product))
    .limit(1);
  return row?.manifest ?? undefined;
}
