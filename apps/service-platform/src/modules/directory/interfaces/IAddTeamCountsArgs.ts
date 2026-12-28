import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IListVisibility } from "../../../interfaces/IListVisibility.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "./ITeam.ts";

/**
 * Teams to complete with their counts.
 */
export interface IAddTeamCountsArgs {
  /** The transaction the teams were read in. */
  readonly transaction: ITenantTransaction;
  /** The teams. */
  readonly teams: readonly ITeam[];
  /** Which teams the caller may see. */
  readonly visibility: IListVisibility;
  /** The operations of access, which count roles and permissions. */
  readonly access: IAccessOperations;
}
