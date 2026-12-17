import type { UserPrincipal } from "../../../interfaces/UserPrincipal.ts";

/**
 * Whether a user may use a product now.
 */
export interface ProductUseInput {
  /** The user. */
  readonly principal: UserPrincipal;
  /** The product slug. */
  readonly product: string;
}
