import type { ProductManifest, ProductStatus } from "../../../shared/products/index.ts";

/**
 * What reading one product's manifest gave.
 */
export interface ManifestReading {
  /** `available` with a fitting manifest, `incompatible` or `unreachable` without. */
  readonly status: ProductStatus;
  /** The manifest, when it fits. */
  readonly manifest?: ProductManifest;
  /** Why it does not, for the log. */
  readonly reason?: string;
}
