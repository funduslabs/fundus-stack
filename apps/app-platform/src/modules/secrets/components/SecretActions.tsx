import { Button } from "@fundusstack/module-sdk/components";
import { RefreshCw, Trash2 } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDetailProps } from "../interfaces/ISecretDetailProps.ts";
import { DeleteSecretDialog } from "./DeleteSecretDialog.tsx";
import { ReplaceValueDialog } from "./ReplaceValueDialog.tsx";

/**
 * Replacing the value of a secret and deleting it, for whoever may write to
 * its folder; a secret of a source changes only there.
 *
 * @param props The secret.
 * @returns The buttons and their dialogs, or nothing.
 */
export function SecretActions({ detail }: ISecretDetailProps): JSX.Element | null {
  const t = useSecretsText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.storeSecrets);
  const [isReplacing, setIsReplacing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  function handleReplace(): void {
    setIsReplacing(true);
  }
  function handleDelete(): void {
    setIsDeleting(true);
  }
  if (detail.entryPath !== undefined || !detail.rights.includes("write")) return null;
  return (
    <>
      {!isOff && (
        <Button onClick={handleReplace}>
          <RefreshCw aria-hidden /> {t.fixed("replace")}
        </Button>
      )}
      <Button variant="danger" onClick={handleDelete}>
        <Trash2 aria-hidden /> {t.fixed("deleteSecret")}
      </Button>
      <ReplaceValueDialog detail={detail} isShown={isReplacing} onOpenChange={setIsReplacing} />
      <DeleteSecretDialog detail={detail} isShown={isDeleting} onOpenChange={setIsDeleting} />
    </>
  );
}
