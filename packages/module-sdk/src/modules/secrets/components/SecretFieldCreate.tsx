import { FeatureOffInDemo } from "../../components/components/FeatureOffInDemo.tsx";
import type { ISecretDraft } from "../../secretControls/interfaces/ISecretDraft.ts";
import { SecretCreateForm } from "../../secretControls/components/SecretCreateForm.tsx";
import type { JSX } from "react";
import { useDemoContact } from "../../../hooks/useDemoContact.ts";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { useCreateSecret } from "../hooks/useCreateSecret.ts";
import { STORE_SECRETS_FEATURE } from "../constants/STORE_SECRETS_FEATURE.ts";
import type { ISecretFieldCreateProps } from "../interfaces/ISecretFieldCreateProps.ts";

/**
 * The form of a `SecretField` for a new secret in the open folder, or the
 * explanation in its place where the platform stores no secrets because the
 * organization is a demo.
 *
 * @param props See {@link ISecretFieldCreateProps}.
 * @returns The form, with the platform's reason when it refuses the secret.
 */
export function SecretFieldCreate(props: ISecretFieldCreateProps): JSX.Element {
  const { path, suggestedName, onCreated, onCancel } = props;
  const { demoMode } = usePlatformRuntime();
  const reportContact = useDemoContact(STORE_SECRETS_FEATURE);
  const { mutate, isPending, error } = useCreateSecret();
  function handleSubmit({ name, value }: ISecretDraft): void {
    mutate({ path, name, value }, { onSuccess: () => onCreated({ path, name }) });
  }
  if (demoMode.status === "active" && demoMode.offFeatures.includes(STORE_SECRETS_FEATURE)) {
    return <FeatureOffInDemo variant="inline" contactUrl={demoMode.contactUrl} onContact={reportContact} />;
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
