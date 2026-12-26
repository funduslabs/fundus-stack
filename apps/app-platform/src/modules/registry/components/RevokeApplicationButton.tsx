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
import type { JSX } from "react";
import type { IRevokeApplicationButtonProps } from "../interfaces/IRevokeApplicationButtonProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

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
  const t = useRegistryText();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          isLoading={isPending}
          aria-label={t("myApplicationsRevokeOne", { application: name })}
        >
          {t("myApplicationsRevoke")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("myApplicationsConfirmTitle", { application: name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("myApplicationsConfirmDescription", { application: name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("myApplicationsCancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onConfirm}>
            {t("myApplicationsRevoke")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
