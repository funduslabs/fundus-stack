import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IDelegation } from "./IDelegation.ts";

/**
 * A deleted delegation whose end is to be made effective and visible.
 */
export interface IEndDelegationArgs {
  /** The delegation, already deleted. */
  readonly delegation: IDelegation;
  /** Why it ended: `revoked`, `user_deactivated`, `user_deleted` or `product_disabled`. */
  readonly reason: string;
  /** Who ended it. */
  readonly actor: IActor;
}
