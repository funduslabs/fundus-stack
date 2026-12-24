import { listMissingProducts } from "./listMissingProducts.ts";
import { readManifest } from "./readManifest.ts";

/**
 * Whether a product without a manifest here (`listMissingProducts`) answers
 * now. It reads the manifests of these products only, without a lock or a
 * transaction, and keeps nothing: `refreshProducts` registers them.
 *
 * @returns Whether a refresh would find such a manifest; false when no product misses one.
 */
export async function isMissingManifestServed(): Promise<boolean> {
  const readings = await Promise.all(listMissingProducts().map((product) => readManifest(product.config)));
  return readings.some((reading) => reading.status !== "unreachable");
}
