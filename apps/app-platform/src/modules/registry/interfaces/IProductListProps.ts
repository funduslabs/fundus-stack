import type { UseQueryResult } from "@tanstack/react-query";
import type { IOrganizationProduct } from "./IOrganizationProduct.ts";

/** Props of `ProductList`. */
export interface IProductListProps {
  /** The read of the organization's products. */
  readonly products: UseQueryResult<readonly IOrganizationProduct[]>;
}
