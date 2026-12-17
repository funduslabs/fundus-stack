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
import type { IRevokeClientCredentialDialogProps } from "../interfaces/IRevokeClientCredentialDialogProps.ts";

/**
 * The question before revoking a client credential.
 *
 * @param props The dialogs' state.
 * @returns The dialog.
 */
export function RevokeClientCredentialDialog({ dialogs }: IRevokeClientCredentialDialogProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <AlertDialog open={dialogs.revoking !== null} onOpenChange={dialogs.handleRevokeOpenChange}>
      <AlertDialogContent onCloseAutoFocus={dialogs.returnFocus.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {i18n.t("serviceAccounts.credentials.revokeTitle", { name: dialogs.revoking?.name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {i18n.t("serviceAccounts.credentials.revokeDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={dialogs.revoke.isPending}
            onClick={dialogs.handleRevokeConfirm}
          >
            {i18n.t("serviceAccounts.credentials.revoke")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
