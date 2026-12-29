import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Teams whose access is counted.
 */
export interface ICountTeamAccessArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The ids of each team and the teams above it, by the id of the team. */
  readonly lines: ReadonlyMap<string, readonly string[]>;
}
