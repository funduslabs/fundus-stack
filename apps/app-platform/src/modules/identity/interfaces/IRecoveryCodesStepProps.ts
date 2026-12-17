/** Props of `RecoveryCodesStep`. */
export interface IRecoveryCodesStepProps {
  /** The codes, shown only now. */
  readonly codes: readonly string[];
  /** Called once the user confirmed that they saved the codes. */
  readonly onDone: () => void;
}
