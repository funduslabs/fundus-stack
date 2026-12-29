import { useUsageFlow } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { EMPTY_SOURCE_DRAFT } from "../constants/EMPTY_SOURCE_DRAFT.ts";
import { useCreateSource } from "../hooks/useCreateSource.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceForm } from "../hooks/useSourceForm.ts";
import type { ICreateSourceFormProps } from "../interfaces/ICreateSourceFormProps.ts";
import { sourcePathOf } from "../services/sourcePathOf.ts";
import { SourceForm } from "./SourceForm.tsx";

/**
 * Registers a secret source and opens its page, which shows whether it answers.
 *
 * @param props What closes the dialog.
 * @returns The form.
 */
export function CreateSourceForm({ onDone }: ICreateSourceFormProps): JSX.Element {
  const t = useSecretsText();
  const navigate = useNavigate();
  const flow = useUsageFlow({ flow: "add_secret_source" });
  const save = useCreateSource(flow);
  function handleSaved(id: string): void {
    toast(t.fixed("sourceCreated"), { variant: "success" });
    onDone();
    void navigate({ to: sourcePathOf(id) });
  }
  const form = useSourceForm({
    initial: EMPTY_SOURCE_DRAFT,
    save,
    onSaved: handleSaved,
    onRefused: flow.fail,
  });
  return <SourceForm form={form} isExisting={false} onCancel={onDone} />;
}
