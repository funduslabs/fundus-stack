import type { TeamChanges } from "./TeamChanges.ts";

/**
 * A change of one team.
 */
export interface UpdateTeamRowInput {
  /** Id of the team. */
  readonly teamId: string;
  /** The columns to set. */
  readonly changes: TeamChanges;
}
