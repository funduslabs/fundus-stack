import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialogProps } from "../interfaces/IFolderDialogProps.ts";
import { CreateFolderForm } from "./CreateFolderForm.tsx";
import { FormDialog } from "./FormDialog.tsx";

/**
 * Creates a folder in the open one, kept by the platform or backed by a
 * secret source.
 *
 * @param props The folder, and whether the dialog is shown.
 * @returns The dialog.
 */
export function CreateFolderDialog({ open, isShown, onOpenChange }: IFolderDialogProps): JSX.Element {
  const t = useSecretsText();
  function handleDone(): void {
    onOpenChange(false);
  }
  return (
    <FormDialog
      size="lg"
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t.fixed("createFolder")}
      description={t("createFolderDescription", { path: open.path })}
    >
      <CreateFolderForm open={open} onDone={handleDone} />
    </FormDialog>
  );
}
