import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import type { IDeleteTeamDialogProps } from "../interfaces/IDeleteTeamDialogProps.ts";
import { useDeleteTeam } from "../hooks/useDeleteTeam.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Asks before it deletes a team; a refusal shows in a toast.
 *
 * @param props The team as read, its name, whether the dialog is open and what follows.
 * @returns The question.
 */
export function DeleteTeamDialog({
  version,
  name,
  open,
  onOpenChange,
  onDeleted,
}: IDeleteTeamDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const remove = useDeleteTeam(name, onDeleted);
  const returnFocus = useDialogReturnFocus();
  const onError = useWriteErrorToast();
  function handleConfirm(): void {
    remove.mutate(version, { onError });
  }
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent {...returnFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("teamsDeleteTitle", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t.fixed("teamsDeleteDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.fixed("orgAccess.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={handleConfirm}>
            {i18n.fixed("orgAccess.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
