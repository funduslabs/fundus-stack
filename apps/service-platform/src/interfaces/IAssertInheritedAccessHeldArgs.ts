import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Teams that a team moves below.
 */
export interface IAssertInheritedAccessHeldArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The teams that are newly above it, whose assignments with `shouldIncludeSubteams` reach its members. */
  readonly ancestorIds: readonly string[];
}
