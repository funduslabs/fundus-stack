import type { ITeamAccessCounts } from "../../../interfaces/ITeamAccessCounts.ts";

/** What a team holds, in numbers; the roles and permissions only for callers who may see access. */
export interface ITeamCounts extends Partial<ITeamAccessCounts> {
  /** Direct members: users and service accounts. */
  readonly members: number;
  /** Direct subteams that the caller may see. */
  readonly subteams: number;
}
