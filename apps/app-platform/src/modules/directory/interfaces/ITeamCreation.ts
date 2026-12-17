import type { ITeamReference } from "./ITeamReference.ts";

/** A new team, top-level or below a parent. */
export interface ITeamCreation {
  /** Creates a team. */
  readonly mode: "create";
  /** The team the new one goes below, if any. */
  readonly parent?: ITeamReference;
}
