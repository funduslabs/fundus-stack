import { Button } from "@fundusstack/ui";
import { FolderPlus, Plus, Trash2 } from "lucide-react";
import { type JSX, useState } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialog } from "../interfaces/IFolderDialog.ts";
import type { IOpenFolderProps } from "../interfaces/IOpenFolderProps.ts";
import { FolderDialogs } from "./FolderDialogs.tsx";

/**
 * What the user may do in the open folder: create a secret or a folder in
 * it, unless a secret source holds it, and delete it. The platform decides
 * every change.
 *
 * @param props The open folder.
 * @returns The buttons and their dialogs.
 */
export function FolderActions({ open }: IOpenFolderProps): JSX.Element {
  const t = useSecretsText();
  const [dialog, setDialog] = useState<IFolderDialog>();
  const { path, folder, entryPath, rights } = open;
  const isInternal = entryPath === undefined;
  const canManage = rights.includes("manage");
  const canDelete = canManage && path !== "/" && folder?.attributes.path === path;
  function handleClose(): void {
    setDialog(undefined);
  }
  function handleDelete(): void {
    setDialog("delete");
  }
  function handleCreateFolder(): void {
    setDialog("folder");
  }
  function handleCreateSecret(): void {
    setDialog("secret");
  }
  return (
    <>
      {canDelete && (
        <Button onClick={handleDelete}>
          <Trash2 aria-hidden /> {t("deleteFolder")}
        </Button>
      )}
      {isInternal && canManage && (
        <Button onClick={handleCreateFolder}>
          <FolderPlus aria-hidden /> {t("createFolder")}
        </Button>
      )}
      {isInternal && rights.includes("write") && (
        <Button variant="primary" onClick={handleCreateSecret}>
          <Plus aria-hidden /> {t("createSecret")}
        </Button>
      )}
      <FolderDialogs open={open} dialog={dialog} onClose={handleClose} />
    </>
  );
}
