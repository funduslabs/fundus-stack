import type { RegisteredProduct } from "../shared/products/interfaces/RegisteredProduct.ts";

/**
 * A product path a manifest declares as an OAuth protected resource.
 */
export interface OAuthResource {
  /** The product. */
  readonly product: RegisteredProduct;
  /** The path on the tenant origin, `/api/<slug>/<declared path>`. */
  readonly path: string;
}
