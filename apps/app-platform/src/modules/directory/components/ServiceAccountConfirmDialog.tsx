import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountDialogProps } from "../interfaces/IServiceAccountDialogProps.ts";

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
  const action = actions.confirming ?? "suspend";
  return (
    <AlertDialog open={actions.confirming !== null} onOpenChange={actions.handleOpenChange}>
      <AlertDialogContent onCloseAutoFocus={actions.returnFocus.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {i18n.t(`serviceAccounts.detail.${action}Title`, { name: serviceAccount.name })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {i18n.t(`serviceAccounts.detail.${action}Description`)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={actions.update.isPending || actions.remove.isPending}
            onClick={actions.handleConfirm}
          >
            {i18n.t(`serviceAccounts.detail.${action}`)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
