import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * Products to enable for the transaction's tenant.
 */
export interface IEnableProductsArgs {
  /** The slugs of the products. */
  readonly products: readonly string[];
  /** Who does it. */
  readonly actor: IActor;
}
