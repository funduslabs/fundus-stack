import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookSecretDialogProps } from "../interfaces/IWebhookSecretDialogProps.ts";
import { SecretField } from "./SecretField.tsx";
import { focusOnClose } from "../services/focusOnClose.ts";

/**
 * Shows a new signing secret, which the platform answers only once (after
 * creating a webhook or rotating its secret), until the user is done. A
 * click outside does not close it, so the secret is not lost by accident.
 *
 * @param props The secret, what ends it and where focus goes back to.
 * @returns The dialog.
 */
export function WebhookSecretDialog({
  secret,
  onDone,
  returnFocusTo,
}: IWebhookSecretDialogProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Dialog open={secret !== undefined} onOpenChange={(open) => !open && onDone()}>
      <DialogContent
        isCloseHidden
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => focusOnClose(event, returnFocusTo)}
      >
        <DialogHeader>
          <DialogTitle>{i18n.t("webhooks.secret.title")}</DialogTitle>
          <DialogDescription>{i18n.t("webhooks.secret.description")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Alert tone="warning">{i18n.t("webhooks.secret.warning")}</Alert>
          <SecretField secret={secret ?? ""} />
        </DialogBody>
        <DialogFooter>
          <Button variant="primary" onClick={onDone}>
            {i18n.t("webhooks.secret.done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
