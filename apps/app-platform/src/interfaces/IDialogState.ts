/** Whether a dialog is open. */
export interface IDialogState {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
}
