import type { RegisteredProduct } from "../../../shared/products/index.ts";

/**
 * A request to forward to a product: the product and the request's method
 * and path below the product (`/api/<slug>/<path>`).
 */
export interface ProductCallInput {
  /** The product. */
  readonly product: RegisteredProduct;
  /** HTTP method of the request. */
  readonly method: string;
  /** Path below the product, starting with `/`. */
  readonly path: string;
}
