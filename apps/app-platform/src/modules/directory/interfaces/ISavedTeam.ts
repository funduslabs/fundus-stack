import type { ITeamAdditionRefusal } from "./ITeamAdditionRefusal.ts";

/** A team that was created or renamed. */
export interface ISavedTeam {
  /** The team's id. */
  readonly id: string;
  /** What a new team did not get, although it was created. */
  readonly refusals: readonly ITeamAdditionRefusal[];
}
