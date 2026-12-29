import type { ILinkage } from "../../../interfaces/ILinkage.ts";

/** The roles given to a team that is above another one. */
export interface ITeamRoleGrant {
  /** The name of the team. */
  readonly teamName: string;
  /** Its roles, as the relationship lists them. */
  readonly linkage: readonly ILinkage[];
}
