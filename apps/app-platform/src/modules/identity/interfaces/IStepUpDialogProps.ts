/** Props of `StepUpDialog`. */
export interface IStepUpDialogProps {
  /** The dialog is shown. */
  readonly open: boolean;
  /** Called with `true` once the session is confirmed, with `false` when the user closed the dialog. */
  readonly onSettled: (isConfirmed: boolean) => void;
}
