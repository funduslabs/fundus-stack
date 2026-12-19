import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * A team whose new members get what it confers.
 */
export interface IAssertTeamAccessHeldArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The team. */
  readonly teamId: string;
  /** The teams above it, whose assignments with `shouldIncludeSubteams` reach its members too. */
  readonly ancestorIds: readonly string[];
}
