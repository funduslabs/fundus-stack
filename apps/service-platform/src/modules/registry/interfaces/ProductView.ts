import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * A product with whether it is enabled for the organization.
 */
export interface ProductView {
  /** The product. */
  readonly product: RegisteredProduct;
  /** Whether the product is enabled for the organization. */
  readonly enabled: boolean;
}
