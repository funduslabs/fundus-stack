import type { IDraggedEntry } from "./IDraggedEntry.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Dragging teams and members to other places of the tree. */
export interface ITeamDrag {
  /** The team or member being dragged, if any. */
  readonly dragged: IDraggedEntry | undefined;
  /** Starts to drag a team or member. */
  readonly start: (entry: IDraggedEntry) => void;
  /** Ends the dragging, dropped or not. */
  readonly end: () => void;
  /** Asks to move what is dragged to a team, or a team to the top level. */
  readonly drop: (target: ITeamReference | undefined) => void;
}
