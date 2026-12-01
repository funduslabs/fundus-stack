import type { UserPrincipal } from "../../identity/index.ts";

/**
 * Whether a user may use a product now.
 */
export interface ProductUseInput {
  /** The user. */
  readonly principal: UserPrincipal;
  /** The product slug. */
  readonly product: string;
}
