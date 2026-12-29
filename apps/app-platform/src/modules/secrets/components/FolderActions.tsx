import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button } from "@fundusstack/module-sdk/components";
import { FolderPlus, Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialog } from "../interfaces/IFolderDialog.ts";
import type { IOpenFolderProps } from "../interfaces/IOpenFolderProps.ts";
import { FolderDialogs } from "./FolderDialogs.tsx";
import { FolderMenu } from "./FolderMenu.tsx";

/**
 * What the user may do in the open folder: create a secret or a folder in
 * it or import a file, unless a secret source holds it, and delete it. The
 * command menu opens the form of a new secret with `?action=create`. The
 * platform decides every change.
 *
 * @param props The open folder.
 * @returns The buttons and their dialogs.
 */
export function FolderActions({ open }: IOpenFolderProps): JSX.Element {
  const t = useSecretsText();
  const [dialog, setDialog] = useState<IFolderDialog>();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.storeSecrets);
  const isInternal = open.entryPath === undefined;
  const canWrite = isInternal && open.rights.includes("write") && !isOff;
  function handleClose(): void {
    setDialog(undefined);
  }
  function handleCreateFolder(): void {
    setDialog("folder");
  }
  function handleCreateSecret(): void {
    setDialog("secret");
  }
  useRequestedAction("create", () => setDialog("secretAnywhere"));
  return (
    <>
      <FolderMenu open={open} onAsk={setDialog} />
      {isInternal && open.rights.includes("manage") && (
        <Button onClick={handleCreateFolder}>
          <FolderPlus aria-hidden /> {t.fixed("createFolder")}
        </Button>
      )}
      {canWrite && (
        <Button variant="primary" onClick={handleCreateSecret}>
          <Plus aria-hidden /> {t.fixed("createSecret")}
        </Button>
      )}
      <FolderDialogs open={open} dialog={dialog} onClose={handleClose} />
    </>
  );
}
