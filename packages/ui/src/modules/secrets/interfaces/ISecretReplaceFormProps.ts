/** Props of {@link SecretReplaceForm}. */
export interface ISecretReplaceFormProps {
  /** Called with the new value once it is valid and the user submits. */
  readonly onSubmit: (value: string) => void;
  /** Shows a "Cancel" button that calls it. */
  readonly onCancel?: () => void;
  /** The value is being replaced; shows a spinner on the submit button and disables the form. */
  readonly isSubmitting?: boolean;
  /** Why the product could not replace the value. */
  readonly error?: string;
  /** Classes of the form. */
  readonly className?: string;
}
