import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * A product to disable for the transaction's tenant.
 */
export interface IDisableProductArgs {
  /** The slug of the product. */
  readonly product: string;
  /** Who does it. */
  readonly actor: IActor;
}
