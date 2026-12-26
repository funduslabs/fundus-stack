import { type IFundusManifest, namespaceOf } from "@fundusstack/platform-sdk/manifest";
import type { IKnownProduct } from "../../../interfaces/IKnownProduct.ts";
import type { IStoredProduct } from "../interfaces/IStoredProduct.ts";
import { LEAVING_REFRESHES } from "../constants/LEAVING_REFRESHES.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The products that are not configured here but that a replica has read a
 * short time ago, so one with another configuration still registers them,
 * as during a rollout. They stay in the SpiceDB schema with all their
 * relationships: the replica that knows more products may be the older one,
 * whose requests still need them, or the newer one, whose new product an
 * older replica that starts again must not delete.
 *
 * @param rows - What the registry stored about every product.
 * @param stored - The stored manifests that can be used, by slug.
 * @returns The products another replica still registers, with their stored manifests.
 */
export function leavingProductsOf(
  rows: readonly IStoredProduct[],
  stored: ReadonlyMap<string, IFundusManifest>,
): IKnownProduct[] {
  const { products, durations } = usePlatformConfig();
  const configured = new Set(products.map((product) => product.slug));
  const since = Date.now() - LEAVING_REFRESHES * durations.manifestRefresh;
  return rows
    .filter((row) => !configured.has(row.slug) && row.checkedAt.getTime() > since)
    .map((row) => {
      const manifest = stored.get(row.slug);
      return {
        slug: row.slug,
        namespace: namespaceOf(row.slug),
        ...(manifest === undefined ? {} : { manifest }),
      };
    });
}
