/** Props of `RecoveryCodeInput`. */
export interface IRecoveryCodeInputProps {
  /** The recovery code entered so far. */
  readonly value: string;
  /** The user typed or pasted. */
  readonly onChange: (value: string) => void;
  /** A request is in progress; the field is disabled. */
  readonly isPending: boolean;
}
