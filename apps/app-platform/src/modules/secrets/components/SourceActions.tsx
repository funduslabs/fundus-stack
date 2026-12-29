import { Button } from "@fundusstack/module-sdk/components";
import { Pencil, Trash2 } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { DeleteSourceDialog } from "./DeleteSourceDialog.tsx";
import { EditSourceDialog } from "./EditSourceDialog.tsx";

/**
 * Changing a secret source, unless sources are off, and removing it.
 *
 * @param props The source.
 * @returns The buttons and their dialogs.
 */
export function SourceActions({ detail }: ISourceDetailProps): JSX.Element {
  const t = useSecretsText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectSecretSources);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  function handleEdit(): void {
    setIsEditing(true);
  }
  function handleDelete(): void {
    setIsDeleting(true);
  }
  return (
    <>
      {!isOff && (
        <Button onClick={handleEdit}>
          <Pencil aria-hidden /> {t.fixed("sourceEdit")}
        </Button>
      )}
      <Button variant="danger" onClick={handleDelete}>
        <Trash2 aria-hidden /> {t.fixed("deleteSecret")}
      </Button>
      <EditSourceDialog detail={detail} isShown={isEditing} onOpenChange={setIsEditing} />
      <DeleteSourceDialog detail={detail} isShown={isDeleting} onOpenChange={setIsDeleting} />
    </>
  );
}
