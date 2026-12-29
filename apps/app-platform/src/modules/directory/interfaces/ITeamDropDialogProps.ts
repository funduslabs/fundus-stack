import type { ITeamDialogState } from "./ITeamDialogState.ts";
import type { ITeamMove } from "./ITeamMove.ts";

/** Props of `TeamDropDialog`. */
export interface ITeamDropDialogProps extends ITeamDialogState {
  /** What was dropped and where. */
  readonly move: ITeamMove;
}
