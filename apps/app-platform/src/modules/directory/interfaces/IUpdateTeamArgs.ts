import type { ITeamInput } from "./ITeamInput.ts";
import type { ITeamVersion } from "./ITeamVersion.ts";

/** What `updateTeam` changes: the team as read and what its form holds. */
export interface IUpdateTeamArgs extends ITeamVersion, ITeamInput {
  /** Whether the team goes below another parent, or to the top level; else its place is not sent. */
  readonly isMoved: boolean;
}
