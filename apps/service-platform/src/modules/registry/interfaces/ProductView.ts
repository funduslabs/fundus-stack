import type { RegisteredProduct } from "../../../shared/products/index.ts";
import type { License } from "./License.ts";

/**
 * A product with the organization's license of it, if any.
 */
export interface ProductView {
  /** The product. */
  readonly product: RegisteredProduct;
  /** The organization's license, in any status. */
  readonly license?: License;
}
