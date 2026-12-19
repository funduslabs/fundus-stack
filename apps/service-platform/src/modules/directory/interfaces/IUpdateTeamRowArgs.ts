import type { ITeamChanges } from "./ITeamChanges.ts";

/**
 * A change of one team.
 */
export interface IUpdateTeamRowArgs {
  /** Id of the team. */
  readonly teamId: string;
  /** The columns to set. */
  readonly changes: ITeamChanges;
}
