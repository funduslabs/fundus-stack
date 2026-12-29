import { useUrlSource } from "@fundusstack/module-sdk";
import { type FormEvent, useMemo, useState } from "react";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";
import type { ISourceForm } from "../interfaces/ISourceForm.ts";
import type { IUseSourceFormArgs } from "../interfaces/IUseSourceFormArgs.ts";
import { sourceDraftErrorsOf } from "../services/sourceDraftErrorsOf.ts";
import { sourceRefusalOf } from "../services/sourceRefusalOf.ts";
import { useSecretsErrorText } from "./useSecretsErrorText.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The form of a secret source, new or existing: checks what it can before it
 * sends, and shows what the platform refuses at its field. An address that
 * accepts only callers with a client certificate switches it on.
 *
 * @param args What the form starts with, what saves it and what follows.
 * @returns The state of the form.
 */
export function useSourceForm<TResult>(args: IUseSourceFormArgs<TResult>): ISourceForm {
  const { initial, save, onSaved, onRefused } = args;
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const [entered, setEntered] = useState<ISourceDraft>(initial);
  const isMtlsRequired = useUrlSource(entered.url)?.isClientCertificateRequired ?? false;
  // The switch goes back to what the user set once the URL leads elsewhere.
  const draft = useMemo(
    () => (isMtlsRequired ? { ...entered, isMtlsEnabled: true } : entered),
    [entered, isMtlsRequired],
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const found = sourceDraftErrorsOf(draft, t);
  // A refusal is about what was sent: it goes once the user changes the form.
  const refusal = save.variables === draft ? sourceRefusalOf(save.error, t) : undefined;
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setHasSubmitted(true);
    if (save.isPending) return;
    if (Object.keys(found).length > 0) return onRefused?.();
    save.mutate(draft, { onSuccess: onSaved });
  };
  const isFieldAtFault = sourceRefusalOf(save.error, t) !== undefined;
  return {
    draft,
    isMtlsRequired,
    change: (changes) => setEntered((current) => ({ ...current, ...changes })),
    errors: { ...refusal, ...(hasSubmitted && found) },
    failure: save.error === null || isFieldAtFault ? undefined : describe(save.error),
    isPending: save.isPending,
    handleSubmit,
  };
}
