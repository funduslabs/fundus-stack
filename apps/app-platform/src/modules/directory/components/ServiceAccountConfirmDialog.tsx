import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  SafeDeleteDialog,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IServiceAccountDialogProps } from "../interfaces/IServiceAccountDialogProps.ts";
import { SERVICE_ACCOUNT_CONFIRMATION_TEXTS } from "../constants/SERVICE_ACCOUNT_CONFIRMATION_TEXTS.ts";

/**
 * The question before suspending or deleting a service account; to delete it, the user types its name.
 *
 * @param props The account and the changes.
 * @returns The dialog.
 */
export function ServiceAccountConfirmDialog(props: IServiceAccountDialogProps): JSX.Element {
  const { serviceAccount, actions } = props;
  const t = useDirectoryText();
  const texts = SERVICE_ACCOUNT_CONFIRMATION_TEXTS.delete;
  return (
    <>
      <SuspendDialog {...props} />
      <SafeDeleteDialog
        open={actions.confirming === "delete"}
        onOpenChange={actions.handleOpenChange}
        onCloseAutoFocus={actions.returnFocus.onCloseAutoFocus}
        title={t(texts.title, { name: serviceAccount.name })}
        description={t.fixed(texts.description)}
        word={serviceAccount.name}
        confirmLabel={t(texts.confirm)}
        onConfirm={actions.handleDeleteConfirm}
      />
    </>
  );
}

/** The question before suspending the account. */
function SuspendDialog({ serviceAccount, actions }: IServiceAccountDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const texts = SERVICE_ACCOUNT_CONFIRMATION_TEXTS.suspend;
  return (
    <AlertDialog open={actions.confirming === "suspend"} onOpenChange={actions.handleOpenChange}>
      <AlertDialogContent onCloseAutoFocus={actions.returnFocus.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t(texts.title, { name: serviceAccount.name })}</AlertDialogTitle>
          <AlertDialogDescription>{t.fixed(texts.description)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.fixed("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={actions.update.isPending}
            onClick={actions.handleSuspendConfirm}
          >
            {t.fixed(texts.confirm)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
