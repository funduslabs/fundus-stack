import type { IActor } from "@fundusstack/core";
import type { Delegation } from "./Delegation.ts";

/**
 * A deleted delegation whose end is to be made effective and visible.
 */
export interface EndDelegationInput {
  /** The delegation, already deleted. */
  readonly delegation: Delegation;
  /** Why it ended: `revoked`, `user_deactivated`, `user_deleted` or `product_disabled`. */
  readonly reason: string;
  /** Who ended it. */
  readonly actor: IActor;
}
