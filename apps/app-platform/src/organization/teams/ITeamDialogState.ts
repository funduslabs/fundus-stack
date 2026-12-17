/** Whether a dialog of the team pages is open. */
export interface ITeamDialogState {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
}
