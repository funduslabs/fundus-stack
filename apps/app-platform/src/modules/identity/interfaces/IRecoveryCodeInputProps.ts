/** Props of `RecoveryCodeInput`. */
export interface IRecoveryCodeInputProps {
  /** What the user entered so far. */
  readonly value: string;
  /** Why the platform refused it, if it did. */
  readonly error: string | undefined;
  /** The field is locked while the code is checked. */
  readonly disabled: boolean;
  /** Called with the new value after every change. */
  readonly onChange: (value: string) => void;
}
