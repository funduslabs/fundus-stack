/** Props of {@link SecretCreateFormActions}. */
export interface ISecretCreateFormActionsProps {
  /** The secret is being created. */
  readonly isSubmitting: boolean;
  /** Why the product could not create the secret. */
  readonly error?: string;
  /** Shows a "Cancel" button that calls it. */
  readonly onCancel?: () => void;
}
