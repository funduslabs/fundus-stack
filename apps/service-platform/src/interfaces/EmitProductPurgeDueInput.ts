import type { IActor } from "@fundusstack/core";

/** The product whose data is to be deleted, of the transaction's tenant. */
export interface EmitProductPurgeDueInput {
  /** The slug of the product. */
  readonly product: string;
  /** Who does it: the operator, or the system for a repetition. */
  readonly actor: IActor;
}
