import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@fundusstack/module-sdk/components";
import { Trash2 } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import type { IDeleteTeamButtonProps } from "../interfaces/IDeleteTeamButtonProps.ts";
import { useDeleteTeam } from "../hooks/useDeleteTeam.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Deletes a team after asking; a refusal shows in a toast.
 *
 * @param props The team as read and its name.
 * @returns The button with its question.
 */
export function DeleteTeamButton({ version, name }: IDeleteTeamButtonProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const remove = useDeleteTeam(name);
  const onError = useWriteErrorToast();
  function handleConfirm(): void {
    remove.mutate(version, { onError });
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="danger">
          <Trash2 /> {t("teamsDelete")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("teamsDeleteTitle", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("teamsDeleteDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("orgAccess.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={handleConfirm}>
            {i18n.t("orgAccess.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
