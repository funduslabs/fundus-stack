import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateTeamArgs } from "./IUpdateTeamArgs.ts";

/**
 * A change of a team inside its transaction.
 */
export interface IApplyTeamUpdateArgs extends IUpdateTeamArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
}
