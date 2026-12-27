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
import type { IDeleteRoleButtonProps } from "../interfaces/IDeleteRoleButtonProps.ts";
import { useDeleteRole } from "../hooks/useDeleteRole.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Deletes a custom role after asking; a refusal shows in a toast.
 *
 * @param props The role as read and its name.
 * @returns The button with its question.
 */
export function DeleteRoleButton({ version, name }: IDeleteRoleButtonProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const remove = useDeleteRole(name);
  const onError = useWriteErrorToast();
  function handleConfirm(): void {
    remove.mutate(version, { onError });
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="danger">
          <Trash2 /> {t("rolesDelete")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("rolesDeleteTitle", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("rolesDeleteDescription")}</AlertDialogDescription>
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
