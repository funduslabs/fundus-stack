import { useUsageFlow } from "@fundusstack/module-sdk";
import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";
import type { IIdentityProviderFieldErrors } from "../interfaces/IIdentityProviderFieldErrors.ts";
import type { IIdentityProviderForm } from "../interfaces/IIdentityProviderForm.ts";
import { identityProviderDraftErrorsOf } from "../services/identityProviderDraftErrorsOf.ts";
import { identityProviderDraftOf } from "../services/identityProviderDraftOf.ts";
import { identityProviderRefusalOf } from "../services/identityProviderRefusalOf.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";
import { useSaveIdentityProvider } from "./useSaveIdentityProvider.ts";

/**
 * The form that creates or changes an identity provider: checks what it
 * can before it sends, one request at a time, shows the platform's
 * refusals at their fields and focuses the first invalid one.
 *
 * @param provider The provider to change; a new one without it.
 * @param onSaved Gets the saved provider.
 * @returns The state of the form.
 */
export function useIdentityProviderForm(
  provider: IVersionedIdentityProvider | undefined,
  onSaved: (saved: IVersionedIdentityProvider) => void,
): IIdentityProviderForm {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  const [draft, setDraft] = useState(() => identityProviderDraftOf(provider));
  const problems = identityProviderDraftErrorsOf(draft, provider === undefined, t);
  const [errors, setErrors] = useState<IIdentityProviderFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [errors]);
  const handleError = (error: Error): void => {
    const refusal = identityProviderRefusalOf(error, t);
    if (refusal === undefined) setFailure(errorText(i18n, error));
    else setErrors(refusal);
  };
  const flow = useUsageFlow({ flow: "add_identity_provider", isOpen: provider === undefined });
  const save = useSaveIdentityProvider({ provider, flow, onSaved, onError: handleError });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (save.isPending) return;
    setFailure(undefined);
    setErrors({});
    if (Object.keys(problems).length === 0) save.mutate(draft);
    else flow.fail();
  };
  const handleChange = (changed: IIdentityProviderDraft): void => setDraft(changed);
  return { draft, problems, errors, failure, isPending: save.isPending, formRef, handleChange, handleSubmit };
}
