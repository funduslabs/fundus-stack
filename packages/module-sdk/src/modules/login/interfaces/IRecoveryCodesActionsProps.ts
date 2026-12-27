/** Props of `RecoveryCodesActions`. */
export interface IRecoveryCodesActionsProps {
  /** The recovery codes as a text file, one per line. */
  readonly text: string;
  /** A request is in progress; the buttons are disabled. */
  readonly isPending: boolean;
}
