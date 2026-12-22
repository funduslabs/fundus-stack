import type { IRefreshProductsArgs } from "./IRefreshProductsArgs.ts";

/**
 * What `deleteTenantsProduct` works on.
 */
export interface IDeleteTenantsProductArgs {
  /** The slug of the removed product. */
  readonly product: string;
  /** The writes of the other modules. */
  readonly operations: IRefreshProductsArgs;
}
