import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * What `writeProductSchema` writes the schema for.
 */
export interface ProductSchemaInput {
  /** The products with the manifests just read (or kept). */
  readonly products: readonly RegisteredProduct[];
  /** The manifests stored before, by slug. */
  readonly stored: ReadonlyMap<string, ProductManifest>;
}
