/** Props of {@link SecretValueToggle}. */
export interface ISecretValueToggleProps {
  /** The value is shown. */
  readonly isShown: boolean;
  /** Disables the button. */
  readonly disabled: boolean;
  /** Called when the user wants to show or hide the value. */
  readonly onToggle: () => void;
}
