import type { JSX } from "react";
import type { IFolderDialogsProps } from "../interfaces/IFolderDialogsProps.ts";
import { CreateFolderDialog } from "./CreateFolderDialog.tsx";
import { CreateSecretDialog } from "./CreateSecretDialog.tsx";
import { DeleteFolderDialog } from "./DeleteFolderDialog.tsx";

/**
 * The dialogs of the open folder: a new secret, a new folder, its deletion.
 *
 * @param props The folder, the dialog that is shown and what closes it.
 * @returns The dialogs.
 */
export function FolderDialogs({ open, dialog, onClose }: IFolderDialogsProps): JSX.Element {
  return (
    <>
      <CreateSecretDialog open={open} isShown={dialog === "secret"} onOpenChange={onClose} />
      <CreateFolderDialog open={open} isShown={dialog === "folder"} onOpenChange={onClose} />
      <DeleteFolderDialog open={open} isShown={dialog === "delete"} onOpenChange={onClose} />
    </>
  );
}
