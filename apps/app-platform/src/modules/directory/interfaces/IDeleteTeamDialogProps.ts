import type { IDialogState } from "../../../interfaces/IDialogState.ts";
import type { IDeleteTeamButtonProps } from "./IDeleteTeamButtonProps.ts";

/** Props of `DeleteTeamDialog`. */
export interface IDeleteTeamDialogProps extends Omit<IDeleteTeamButtonProps, "onDeleted">, IDialogState {
  /** Runs once the team is deleted, e.g. to leave its page. */
  readonly onDeleted?: () => void;
}
