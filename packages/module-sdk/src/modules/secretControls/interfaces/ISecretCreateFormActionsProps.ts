/** Props of {@link SecretCreateFormActions}. */
export interface ISecretCreateFormActionsProps {
  /** The form is being sent. */
  readonly isSubmitting: boolean;
  /** The text of the button that sends the form. */
  readonly submitLabel: string;
  /** Why the product could not save the secret. */
  readonly error?: string;
  /** Shows a "Cancel" button that calls it. */
  readonly onCancel?: () => void;
}
