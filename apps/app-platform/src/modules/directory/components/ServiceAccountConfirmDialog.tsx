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
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IServiceAccountDialogProps } from "../interfaces/IServiceAccountDialogProps.ts";
import { SERVICE_ACCOUNT_CONFIRMATION_TEXTS } from "../constants/SERVICE_ACCOUNT_CONFIRMATION_TEXTS.ts";

/**
 * The question before suspending or deleting a service account.
 *
 * @param props The account and the changes.
 * @returns The dialog.
 */
export function ServiceAccountConfirmDialog({
  serviceAccount,
  actions,
}: IServiceAccountDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const texts = SERVICE_ACCOUNT_CONFIRMATION_TEXTS[actions.confirming ?? "suspend"];
  return (
    <AlertDialog open={actions.confirming !== null} onOpenChange={actions.handleOpenChange}>
      <AlertDialogContent onCloseAutoFocus={actions.returnFocus.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t(texts.title, { name: serviceAccount.name })}</AlertDialogTitle>
          <AlertDialogDescription>{t.fixed(texts.description)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.fixed("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={actions.update.isPending || actions.remove.isPending}
            onClick={actions.handleConfirm}
          >
            {t.fixed(texts.confirm)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
