import type { JSX } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import type { IFolderDialogsProps } from "../interfaces/IFolderDialogsProps.ts";
import { CreateFolderDialog } from "./CreateFolderDialog.tsx";
import { CreateSecretDialog } from "./CreateSecretDialog.tsx";
import { DeleteFolderDialog } from "./DeleteFolderDialog.tsx";
import { ImportEnvDialog } from "./ImportEnvDialog.tsx";

/**
 * The dialogs of the open folder: a new secret, a new folder, an import, its deletion.
 *
 * @param props The folder, the dialog that is shown and what closes it.
 * @returns The dialogs.
 */
export function FolderDialogs({ open, dialog, onClose }: IFolderDialogsProps): JSX.Element {
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.storeSecrets);
  const isChoosingFolder = dialog === "secretAnywhere";
  // The address can ask for the form; without the right, or where secrets are off, there is none.
  const isCreating = (dialog === "secret" || isChoosingFolder) && open.rights.includes("write") && !isOff;
  return (
    <>
      <CreateSecretDialog
        open={open}
        isShown={isCreating}
        isChoosingFolder={isChoosingFolder}
        onOpenChange={onClose}
      />
      <CreateFolderDialog open={open} isShown={dialog === "folder"} onOpenChange={onClose} />
      <ImportEnvDialog open={open} isShown={dialog === "import"} onOpenChange={onClose} />
      <DeleteFolderDialog open={open} isShown={dialog === "delete"} onOpenChange={onClose} />
    </>
  );
}
