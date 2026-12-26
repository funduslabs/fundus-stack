import type { IActor } from "@fundusstack/platform-sdk/core";

/** The product whose data is to be deleted, of the transaction's tenant. */
export interface IEmitProductPurgeDueArgs {
  /** The slug of the product. */
  readonly product: string;
  /** Who does it: the operator, or the system for a repetition. */
  readonly actor: IActor;
}
