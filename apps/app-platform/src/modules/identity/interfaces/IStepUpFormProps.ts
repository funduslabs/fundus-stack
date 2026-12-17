/** Props of `StepUpForm`. */
export interface IStepUpFormProps {
  /** Called with `true` once the session is confirmed. */
  readonly onSettled: (isConfirmed: boolean) => void;
}
