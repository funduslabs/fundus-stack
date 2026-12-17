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
import type { JSX, MouseEvent } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookConfirmDialogProps } from "../interfaces/IWebhookConfirmDialogProps.ts";

/**
 * Asks to confirm rotating a subscription's secret or deleting it, and
 * stays open until the platform answered.
 *
 * @param props The state of the confirmation and the endpoint.
 * @returns The dialog.
 */
export function WebhookConfirmDialog({ confirmation, url }: IWebhookConfirmDialogProps): JSX.Element {
  const { i18n } = useHost();
  const isDelete = confirmation.confirm === "delete";
  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    // Stays open until the platform answered.
    event.preventDefault();
    confirmation.run();
  };
  return (
    <AlertDialog
      open={confirmation.confirm !== undefined}
      onOpenChange={(open) => !open && confirmation.close()}
    >
      <AlertDialogContent onCloseAutoFocus={confirmation.onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {i18n.t(isDelete ? "webhooks.detail.deleteTitle" : "webhooks.detail.rotateTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isDelete
              ? i18n.t("webhooks.detail.deleteDescription", { url })
              : i18n.t("webhooks.detail.rotateDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("webhooks.detail.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant={isDelete ? "danger" : "primary"}
            disabled={confirmation.isPending}
            onClick={handleClick}
          >
            {i18n.t(isDelete ? "webhooks.detail.deleteConfirm" : "webhooks.detail.rotateConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
