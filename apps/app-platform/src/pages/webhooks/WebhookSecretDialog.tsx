import {
  Alert,
  Button,
  CopyButton,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/ui";
import type { RefObject } from "react";
import { useHost } from "../../providers/HostProvider.tsx";

/**
 * Shows a new signing secret, which the platform answers only once (after
 * creating a webhook or rotating its secret), until the user is done. A
 * click outside does not close it, so the secret is not lost by accident.
 */
export function WebhookSecretDialog({
  secret,
  onDone,
  returnFocusTo,
}: {
  secret: string | undefined;
  onDone: () => void;
  /** The control focus goes back to on closing; the page's default otherwise. */
  returnFocusTo?: RefObject<HTMLElement | null>;
}) {
  const { i18n } = useHost();
  return (
    <Dialog open={secret !== undefined} onOpenChange={(open) => !open && onDone()}>
      <DialogContent
        isCloseHidden
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => {
          const target = returnFocusTo?.current;
          if (target !== null && target !== undefined && target.isConnected) {
            event.preventDefault();
            target.focus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{i18n.t("webhooks.secret.title")}</DialogTitle>
          <DialogDescription>{i18n.t("webhooks.secret.description")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Alert tone="warning">{i18n.t("webhooks.secret.warning")}</Alert>
          <Field label={i18n.t("webhooks.secret.label")}>
            <Input
              readOnly
              value={secret ?? ""}
              inputClassName="font-mono"
              onFocus={(event) => event.currentTarget.select()}
              trailing={
                <CopyButton
                  value={secret ?? ""}
                  label={i18n.t("webhooks.secret.copy")}
                  copiedLabel={i18n.t("webhooks.secret.copied")}
                  failedLabel={i18n.t("webhooks.secret.copyFailed")}
                />
              }
            />
          </Field>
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
