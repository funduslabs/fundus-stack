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
} from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRevokeApplicationButtonProps } from "../interfaces/IRevokeApplicationButtonProps.ts";

/**
 * Revokes an application the user authorised, after the user confirmed it.
 *
 * @param props The application's name, whether it is being revoked, and what revokes it.
 * @returns The button with its question.
 */
export function RevokeApplicationButton({
  name,
  isPending,
  onConfirm,
}: IRevokeApplicationButtonProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          isLoading={isPending}
          aria-label={i18n.t("myApplications.revokeOne", { application: name })}
        >
          {i18n.t("myApplications.revoke")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{i18n.t("myApplications.confirmTitle", { application: name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {i18n.t("myApplications.confirmDescription", { application: name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("myApplications.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onConfirm}>
            {i18n.t("myApplications.revoke")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
