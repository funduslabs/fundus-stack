import type { IDialogState } from "../../../interfaces/IDialogState.ts";
import type { ITeamMoveTarget } from "./ITeamMoveTarget.ts";
import type { ITeamReference } from "./ITeamReference.ts";
import type { ITeamRowActionKind } from "./ITeamRowActionKind.ts";

/** Props of `TeamRowDialog`. */
export interface ITeamRowDialogProps extends IDialogState {
  /** The team of the row. */
  readonly team: ITeamReference;
  /** What the user chose. */
  readonly kind: ITeamRowActionKind;
  /** Where the team was dropped, for `move` after dragging. */
  readonly target?: ITeamMoveTarget;
}
