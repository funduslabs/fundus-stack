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
import type { JSX, MouseEvent } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookConfirmDialogProps } from "../interfaces/IWebhookConfirmDialogProps.ts";

/**
 * Asks to confirm rotating a subscription's secret or deleting it, and
 * stays open until the platform answered.
 *
 * @param props The state of the confirmation and the endpoint.
 * @returns The dialog.
 */
export function WebhookConfirmDialog({ confirmation, url }: IWebhookConfirmDialogProps): JSX.Element {
  const t = useWebhooksText();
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
          <AlertDialogTitle>{t.fixed(isDelete ? "detailDeleteTitle" : "detailRotateTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {isDelete ? t("detailDeleteDescription", { url: url ?? "" }) : t.fixed("detailRotateDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t.fixed("detailCancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant={isDelete ? "danger" : "primary"}
            disabled={confirmation.isPending}
            onClick={handleClick}
          >
            {t.fixed(isDelete ? "detailDeleteConfirm" : "detailRotateConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
