import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";
import type { ProductStatus } from "../../../shared/products/interfaces/ProductStatus.ts";

/**
 * What reading one product's manifest gave.
 */
export interface ManifestReading {
  /** `available`, `incompatible` or `unreachable`. */
  readonly status: ProductStatus;
  /** The manifest, when one fits. */
  readonly manifest?: ProductManifest;
  /** Why it could not be read or does not fit, for the log and the administrators. */
  readonly reason?: string;
  /** The error of a fetch that failed, for the log. */
  readonly error?: unknown;
}
