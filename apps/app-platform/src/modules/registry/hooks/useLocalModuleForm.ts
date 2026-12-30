import type { ILocalModule } from "@fundusstack/platform-sdk";
import { type FormEvent, useState } from "react";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import type { ILocalModuleDraft } from "../interfaces/ILocalModuleDraft.ts";
import type { ILocalModuleForm } from "../interfaces/ILocalModuleForm.ts";
import { localModuleDraftErrorsOf } from "../services/localModuleDraftErrorsOf.ts";
import { useChangeLocalModule } from "./useChangeLocalModule.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The form of the development section: refuses a slug or an address the
 * host would not load before anything is sent, and saves the origin of the
 * address otherwise; the page loads again after it is saved.
 *
 * @param modules The user's local modules: a slug they have gets the new address.
 * @returns The form's state.
 */
export function useLocalModuleForm(modules: readonly ILocalModule[]): ILocalModuleForm {
  const t = useRegistryText();
  const change = useChangeLocalModule(modules);
  const showError = useWriteErrorToast();
  const [draft, setDraft] = useState<ILocalModuleDraft>({ slug: "", url: "" });
  const problems = localModuleDraftErrorsOf(draft, t);
  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    if (Object.keys(problems).length > 0 || change.isPending) return;
    const url = new URL(draft.url.trim()).origin;
    change.mutate({ kind: "save", slug: draft.slug.trim(), url }, { onError: showError });
  };
  return { draft, setDraft, problems, isPending: change.isPending, handleSubmit };
}
