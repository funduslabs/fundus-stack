import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * The assertion of a jwt-bearer grant and the service that presents it.
 */
export interface GrantAssertionInput {
  /** The signed assertion. */
  readonly assertion: string;
  /** The authenticated service, which must have signed it. */
  readonly service: RegisteredProduct;
}
