import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useDeleteFolder } from "../hooks/useDeleteFolder.ts";
import { useRefreshSecrets } from "../hooks/useRefreshSecrets.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialogProps } from "../interfaces/IFolderDialogProps.ts";
import { folderPathsTo } from "../services/folderPathsTo.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";
import { DeleteDialog } from "./DeleteDialog.tsx";

/**
 * Deletes the open folder and opens the one above it.
 *
 * @param props The folder, and whether the dialog is shown.
 * @returns The dialog.
 */
export function DeleteFolderDialog({ open, isShown, onOpenChange }: IFolderDialogProps): JSX.Element {
  const t = useSecretsText();
  const navigate = useNavigate();
  const refresh = useRefreshSecrets();
  const { path } = open;
  function handleDeleted(): void {
    toast(t("deleteFolderDone", { path }), { variant: "success" });
    onOpenChange(false);
    const parent = folderPathsTo(path).at(-2) ?? "/";
    // Leaves first: the page must not read the folder again that is gone.
    void navigate({ to: SECRETS_PATH, search: folderSearchOf(parent) }).then(refresh);
  }
  return (
    <DeleteDialog
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t("deleteFolderTitle", { path })}
      description={t.fixed(
        open.entryPath === undefined ? "deleteFolderDescription" : "deleteSourceFolderDescription",
      )}
      confirm={t.fixed("deleteFolder")}
      deletion={useDeleteFolder(open)}
      onDeleted={handleDeleted}
    />
  );
}
