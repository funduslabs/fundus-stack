import type { ISecretDraft } from "./ISecretDraft.ts";

/** Props of {@link SecretCreateForm}. */
export interface ISecretCreateFormProps {
  /** The path of the folder the secret is created in, e.g. `/payments/db`; left out when the product asks for it. */
  readonly path?: string;
  /** The name the form starts with, e.g. what the consumer calls the secret. */
  readonly suggestedName?: string;
  /** Called with the name and value once both are valid and the user submits. */
  readonly onSubmit: (secret: ISecretDraft) => void;
  /** Called when the user submits a name or value that is not valid. */
  readonly onRefused?: () => void;
  /** Shows a "Cancel" button that calls it. */
  readonly onCancel?: () => void;
  /** The secret is being created; shows a spinner on the submit button and disables the form. */
  readonly isSubmitting?: boolean;
  /** Why the product could not create the secret, e.g. that the name is taken. */
  readonly error?: string;
  /** Classes of the form. */
  readonly className?: string;
}
