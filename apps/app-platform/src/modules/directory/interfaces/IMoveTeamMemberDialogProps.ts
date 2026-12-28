import type { ITeamDialogState } from "./ITeamDialogState.ts";
import type { ITeamMemberMove } from "./ITeamMemberMove.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `MoveTeamMemberDialog` and `MoveTeamMemberForm`. */
export interface IMoveTeamMemberDialogProps extends ITeamDialogState {
  /** The member and the team they leave. */
  readonly move: ITeamMemberMove;
  /** The team they were dropped on; none when it is still to be chosen. */
  readonly target?: ITeamReference | undefined;
}
