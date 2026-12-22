import { type FormEvent, useState } from "react";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";
import type { ISourceForm } from "../interfaces/ISourceForm.ts";
import type { IUseSourceFormArgs } from "../interfaces/IUseSourceFormArgs.ts";
import { sourceDraftErrorsOf } from "../services/sourceDraftErrorsOf.ts";
import { sourceRefusalOf } from "../services/sourceRefusalOf.ts";
import { useSecretsErrorText } from "./useSecretsErrorText.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The form of a secret source, new or existing: checks what it can before it
 * sends, and shows what the platform refuses at its field.
 *
 * @param args What the form starts with, what saves it and what follows.
 * @returns The state of the form.
 */
export function useSourceForm<TResult>(args: IUseSourceFormArgs<TResult>): ISourceForm {
  const { initial, save, onSaved } = args;
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const [draft, setDraft] = useState<ISourceDraft>(initial);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const found = sourceDraftErrorsOf(draft, t);
  // A refusal is about what was sent: it goes once the user changes the form.
  const refusal = save.variables === draft ? sourceRefusalOf(save.error, t) : undefined;
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setHasSubmitted(true);
    if (Object.keys(found).length > 0 || save.isPending) return;
    save.mutate(draft, { onSuccess: onSaved });
  };
  const isFieldAtFault = sourceRefusalOf(save.error, t) !== undefined;
  return {
    draft,
    change: (changes) => setDraft((current) => ({ ...current, ...changes })),
    errors: { ...refusal, ...(hasSubmitted && found) },
    failure: save.error === null || isFieldAtFault ? undefined : describe(save.error),
    isPending: save.isPending,
    handleSubmit,
  };
}
