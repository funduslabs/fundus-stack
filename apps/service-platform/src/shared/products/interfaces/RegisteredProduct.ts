import type { ProductConfig } from "./ProductConfig.ts";
import type { ProductManifest } from "./ProductManifest.ts";
import type { ProductStatus } from "./ProductStatus.ts";

/**
 * A configured product as the registry knows it.
 */
export interface RegisteredProduct {
  /** The product slug. */
  readonly slug: string;
  /** Its namespace in permissions, events and SpiceDB: the slug with `_` for `-`. */
  readonly namespace: string;
  /** Its entry in `fundus.config.yaml`. */
  readonly config: ProductConfig;
  /** The last manifest that fitted; kept while the product is unreachable, so its permissions stay. */
  readonly manifest?: ProductManifest;
  /** Whether it can be served now. */
  readonly status: ProductStatus;
}
