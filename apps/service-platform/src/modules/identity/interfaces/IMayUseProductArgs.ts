import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";

/**
 * Whether a user may use a product now.
 */
export interface IMayUseProductArgs {
  /** The user. */
  readonly principal: IUserPrincipal;
  /** The product slug. */
  readonly product: string;
}
