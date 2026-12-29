import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceDialogProps } from "../interfaces/ISourceDialogProps.ts";
import { EditSourceForm } from "./EditSourceForm.tsx";
import { FormDialog } from "./FormDialog.tsx";

/**
 * The dialog that changes a secret source.
 *
 * @param props The source and whether the dialog is shown.
 * @returns The dialog.
 */
export function EditSourceDialog({ detail, isShown, onOpenChange }: ISourceDialogProps): JSX.Element {
  const t = useSecretsText();
  function handleDone(): void {
    onOpenChange(false);
  }
  return (
    <FormDialog
      size="lg"
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t("sourceEditTitle", { name: detail.source.attributes.name ?? "" })}
      description={t.fixed("sourceEditDescription")}
    >
      <EditSourceForm detail={detail} onDone={handleDone} />
    </FormDialog>
  );
}
