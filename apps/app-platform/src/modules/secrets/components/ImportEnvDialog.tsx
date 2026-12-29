import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialogProps } from "../interfaces/IFolderDialogProps.ts";
import { FormDialog } from "./FormDialog.tsx";
import { ImportEnv } from "./ImportEnv.tsx";

/**
 * Imports a `.env` file into the open folder.
 *
 * @param props The folder, and whether the dialog is shown.
 * @returns The dialog.
 */
export function ImportEnvDialog({ open, isShown, onOpenChange }: IFolderDialogProps): JSX.Element {
  const t = useSecretsText();
  function handleDone(): void {
    onOpenChange(false);
  }
  return (
    <FormDialog
      size="lg"
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t("importTitle", { path: open.path })}
      description={t.fixed("importDescription")}
    >
      <ImportEnv folderId={open.folder?.id ?? ""} onDone={handleDone} />
    </FormDialog>
  );
}
