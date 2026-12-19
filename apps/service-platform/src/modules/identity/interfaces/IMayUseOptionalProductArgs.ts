import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";

/**
 * Whether a user may use the product of an authorization, if it names one.
 */
export interface IMayUseOptionalProductArgs {
  /** The user. */
  readonly principal: IUserPrincipal;
  /** The product slug; `null` for sign-in only. */
  readonly product: string | null;
}
