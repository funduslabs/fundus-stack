import type { ITeamDialogState } from "./ITeamDialogState.ts";
import type { ITeamCurrent } from "./ITeamCurrent.ts";
import type { ITeamMoveTarget } from "./ITeamMoveTarget.ts";

/** Props of `MoveTeamDialog` and `MoveTeamForm`. */
export interface IMoveTeamDialogProps
  extends ITeamDialogState, Pick<ITeamCurrent, "team" | "parent" | "etag"> {
  /** Where the team was dropped; none when the place is still to be chosen. */
  readonly target?: ITeamMoveTarget | undefined;
}
