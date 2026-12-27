import type { IOrganizationProduct } from "./IOrganizationProduct.ts";
import type { IProductState } from "./IProductState.ts";

/** Props of `ProductSection`. */
export interface IProductSectionProps {
  /** The state the products share. */
  readonly state: IProductState;
  /** The products in that state. */
  readonly products: readonly IOrganizationProduct[];
}
