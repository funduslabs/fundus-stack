import type { ITeamInput } from "./ITeamInput.ts";
import type { ITeamVersion } from "./ITeamVersion.ts";

/** What `updateTeam` changes: the team as read and its new name and description. */
export interface IUpdateTeamArgs extends ITeamVersion, ITeamInput {}
