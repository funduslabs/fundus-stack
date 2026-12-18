import type { IActor } from "@fundusstack/core";

/**
 * Products to enable for the transaction's tenant.
 */
export interface EnableProductsInput {
  /** The slugs of the products. */
  readonly products: readonly string[];
  /** Who does it. */
  readonly actor: IActor;
}
