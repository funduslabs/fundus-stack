import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamMember } from "./ITeamMember.ts";

/**
 * Members of a team to complete with their access.
 */
export interface IAddMemberAccessArgs {
  /** The transaction the members were read in. */
  readonly transaction: ITenantTransaction;
  /** The members. */
  readonly members: readonly ITeamMember[];
  /** The operations of access, which list roles and permissions. */
  readonly access: IAccessOperations;
}
