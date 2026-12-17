import type { ProductConfig } from "../../../shared/products/interfaces/ProductConfig.ts";
import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";
import type { ManifestReading } from "./ManifestReading.ts";
import type { StoredProduct } from "./StoredProduct.ts";

/**
 * What decides a product's status after its manifest was read.
 */
export interface ManifestOutcomeInput {
  /** The configured product. */
  readonly product: ProductConfig;
  /** What reading its manifest gave now. */
  readonly reading: ManifestReading;
  /** Its last accepted manifest, if it is still usable. */
  readonly stored: ProductManifest | undefined;
  /** What the registry stored about it last. */
  readonly previous: StoredProduct | undefined;
  /** The version of this platform. */
  readonly platformVersion: string;
}
