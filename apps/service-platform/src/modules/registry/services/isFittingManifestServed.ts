import { listUnusedProducts } from "./listUnusedProducts.ts";
import { readManifest } from "./readManifest.ts";

/**
 * Whether a refresh would change a product that is off here
 * (`listUnusedProducts`): its manifest fits now, or a product that could not
 * be reached answers. It reads the manifests of these products only, without
 * a lock or a transaction, and keeps nothing: `refreshProducts` registers
 * them. A product that does not fit stays off until its manifest does.
 *
 * @returns Whether to refresh now; false when no product is off.
 */
export async function isFittingManifestServed(): Promise<boolean> {
  const changed = await Promise.all(
    listUnusedProducts().map(async (product) => {
      const { status } = await readManifest(product.config);
      return status !== "unreachable" && status !== product.status;
    }),
  );
  return changed.includes(true);
}
