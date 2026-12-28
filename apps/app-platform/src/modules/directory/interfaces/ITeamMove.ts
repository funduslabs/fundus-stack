import type { IDraggedEntry } from "./IDraggedEntry.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** A team or member that was dropped and the place it was dropped on. */
export interface ITeamMove {
  /** The team or member. */
  readonly dragged: IDraggedEntry;
  /** The team it was dropped on; `undefined` for the top level. */
  readonly target: ITeamReference | undefined;
}
