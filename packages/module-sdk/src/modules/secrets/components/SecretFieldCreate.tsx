import { type ISecretDraft, SecretCreateForm } from "@fundusstack/ui";
import type { JSX } from "react";
import { useCreateSecret } from "../hooks/useCreateSecret.ts";
import type { ISecretFieldCreateProps } from "../interfaces/ISecretFieldCreateProps.ts";

/**
 * The form of a `SecretField` for a new secret in the open folder.
 *
 * @param props See {@link ISecretFieldCreateProps}.
 * @returns The form, with the platform's reason when it refuses the secret.
 */
export function SecretFieldCreate(props: ISecretFieldCreateProps): JSX.Element {
  const { path, suggestedName, onCreated, onCancel } = props;
  const { mutate, isPending, error } = useCreateSecret();
  function handleSubmit({ name, value }: ISecretDraft): void {
    mutate({ path, name, value }, { onSuccess: () => onCreated({ path, name }) });
  }
  return (
    <SecretCreateForm
      path={path}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isPending}
      {...(suggestedName !== undefined && { suggestedName })}
      {...(error !== null && { error: error.message })}
    />
  );
}
