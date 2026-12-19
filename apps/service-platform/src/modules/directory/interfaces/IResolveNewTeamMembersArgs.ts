import type { IToMany } from "../../../interfaces/IToMany.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The linkage document of members to add, read inside the transaction.
 */
export interface IResolveNewTeamMembersArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** The validated linkage document. */
  readonly document: IToMany;
}
