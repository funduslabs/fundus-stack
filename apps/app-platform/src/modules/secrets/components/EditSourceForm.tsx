import { toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceForm } from "../hooks/useSourceForm.ts";
import { useUpdateSource } from "../hooks/useUpdateSource.ts";
import type { IEditSourceFormProps } from "../interfaces/IEditSourceFormProps.ts";
import { sourceDraftOf } from "../services/sourceDraftOf.ts";
import { SourceForm } from "./SourceForm.tsx";

/**
 * Changes a secret source; its slug stays.
 *
 * @param props The source and what closes the dialog.
 * @returns The form.
 */
export function EditSourceForm({ detail, onDone }: IEditSourceFormProps): JSX.Element {
  const t = useSecretsText();
  const save = useUpdateSource(detail);
  function handleSaved(): void {
    toast(t.fixed("sourceSaved"), { variant: "success" });
    onDone();
  }
  const form = useSourceForm({ initial: sourceDraftOf(detail.source), save, onSaved: handleSaved });
  return <SourceForm form={form} isExisting onCancel={onDone} />;
}
