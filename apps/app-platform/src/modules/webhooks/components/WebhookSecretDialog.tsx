import { NeverRecord } from "@fundusstack/module-sdk";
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
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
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
  const t = useWebhooksText();
  return (
    <NeverRecord>
      <Dialog open={secret !== undefined} onOpenChange={(open) => !open && onDone()}>
        <DialogContent
          isCloseHidden
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => focusOnClose(event, returnFocusTo)}
        >
          <DialogHeader>
            <DialogTitle>{t.fixed("secretTitle")}</DialogTitle>
            <DialogDescription>{t.fixed("secretDescription")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <Alert tone="warning">{t.fixed("secretWarning")}</Alert>
            <SecretField secret={secret ?? ""} />
          </DialogBody>
          <DialogFooter>
            <Button variant="primary" onClick={onDone}>
              {t.fixed("secretDone")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
