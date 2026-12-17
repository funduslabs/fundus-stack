/** Whether the role dialog is open. */
export interface IRoleDialogState {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
}
