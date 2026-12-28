import type { IPrincipalAccess } from "../../../interfaces/IPrincipalAccess.ts";
import type { ITeamMember } from "./ITeamMember.ts";

/**
 * A direct member of a team in the list of its members.
 */
export interface IListedTeamMember extends ITeamMember {
  /** What it is given, by any of its teams included; absent for a caller without `platform.view_access`. */
  readonly access?: IPrincipalAccess;
}
