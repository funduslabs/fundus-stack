/** Props of `StepUpForm`. */
export interface IStepUpFormProps {
  /** Called with `true` once the session is confirmed. */
  readonly onSettled: (isConfirmed: boolean) => void;
  /** Whether the change it was needed for is on its way, while the form still shows. */
  readonly isChanging?: boolean;
}
