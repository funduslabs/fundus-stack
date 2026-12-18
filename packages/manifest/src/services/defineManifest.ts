import type { IExactManifest } from "../interfaces/IExactManifest.ts";
import type { IFundusManifestSource } from "../interfaces/IFundusManifestSource.ts";

/**
 * Declares a product's manifest, typically in `<slug>-contracts`, with
 * type checking and editor completion: a member the schema does not know
 * is a type error, and literal types such as the `slug` are kept. Returns
 * the manifest unchanged; the product serves it as `/.well-known/fundus-manifest`
 * and checks it with {@link validateManifest} in its tests.
 */
export function defineManifest<const TManifest extends IFundusManifestSource>(
  manifest: TManifest & IExactManifest<IFundusManifestSource, TManifest>,
): TManifest {
  return manifest;
}
