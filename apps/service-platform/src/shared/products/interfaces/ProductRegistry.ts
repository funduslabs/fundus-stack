import type { RegisteredProduct } from "./RegisteredProduct.ts";

/**
 * The products of the installation, replaced as a whole whenever the
 * registry has read their manifests again.
 */
export interface ProductRegistry {
  /** Every configured product, in configuration order. */
  products: readonly RegisteredProduct[];
  /** The SpiceDB schema this replica wrote last; absent before the first write. */
  schema?: string;
}
