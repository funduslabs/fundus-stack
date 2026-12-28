import type { ITeamAdditions } from "./ITeamAdditions.ts";
import type { ITeamInput } from "./ITeamInput.ts";

/** What the form of a team submits. */
export interface ITeamSubmission {
  /** The team itself. */
  readonly team: ITeamInput;
  /** What a new team gets once it exists; empty for a team to rename. */
  readonly additions: ITeamAdditions;
}
