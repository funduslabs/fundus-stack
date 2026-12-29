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
import type { IRevokeClientCredentialDialogProps } from "../interfaces/IRevokeClientCredentialDialogProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The question before revoking a client credential.
 *
 * @param props The dialogs' state.
 * @returns The dialog.
 */
export function RevokeClientCredentialDialog({ dialogs }: IRevokeClientCredentialDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (
    <AlertDialog open={dialogs.revoking !== null} onOpenChange={dialogs.handleRevokeOpenChange}>
      <AlertDialogContent onCloseAutoFocus={dialogs.returnFocus.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("serviceAccountsCredentialsRevokeTitle", { name: dialogs.revoking?.name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t.fixed("serviceAccountsCredentialsRevokeDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.fixed("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={dialogs.revoke.isPending}
            onClick={dialogs.handleRevokeConfirm}
          >
            {t.fixed("serviceAccountsCredentialsRevoke")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
