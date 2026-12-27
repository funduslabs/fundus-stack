import type { IOrganizationProduct } from "./IOrganizationProduct.ts";
import type { IProductState } from "./IProductState.ts";

/** Props of `ProductCard`. */
export interface IProductCardProps {
  /** The product. */
  readonly product: IOrganizationProduct;
  /** Its state, for the badge. */
  readonly state: IProductState;
}
