import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMoveTeamMembersArgs } from "./IMoveTeamMembersArgs.ts";

/**
 * Members to move inside an open transaction.
 */
export interface IApplyTeamMembersMoveArgs extends IMoveTeamMembersArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
}
