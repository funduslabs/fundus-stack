import type { IKnownProduct } from "../../../interfaces/IKnownProduct.ts";
import type { IRefreshProductsArgs } from "./IRefreshProductsArgs.ts";

/**
 * What `deleteRemovedProducts` works on.
 */
export interface IDeleteRemovedProductsArgs {
  /** Every product still registered: the configured ones, whatever their status, and the leaving ones. */
  readonly registered: readonly IKnownProduct[];
  /** The slugs of the products the registry stored that are registered no more. */
  readonly removedSlugs: readonly string[];
  /** The writes of the other modules. */
  readonly operations: IRefreshProductsArgs;
}
