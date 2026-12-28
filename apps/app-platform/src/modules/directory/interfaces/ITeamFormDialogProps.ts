import type { ITeamCreation } from "./ITeamCreation.ts";
import type { ITeamDialogState } from "./ITeamDialogState.ts";
import type { ITeamEdit } from "./ITeamEdit.ts";

/** Props of `TeamFormDialog` and `TeamForm`: a team to create or to edit, and whether the dialog is open. */
export type ITeamFormDialogProps = (ITeamCreation | ITeamEdit) & ITeamDialogState;
