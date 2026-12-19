import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * A product with whether it is enabled for the organization.
 */
export interface IProductView {
  /** The product. */
  readonly product: IRegisteredProduct;
  /** Whether the product is enabled for the organization. */
  readonly isEnabled: boolean;
}
