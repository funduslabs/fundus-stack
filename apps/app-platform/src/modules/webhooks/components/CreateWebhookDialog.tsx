import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import { WebhookForm } from "./WebhookForm.tsx";
import type { ICreateWebhookDialogProps } from "../interfaces/ICreateWebhookDialogProps.ts";
import { focusOnClose } from "../services/focusOnClose.ts";
import { useCreateWebhookForm } from "../hooks/useCreateWebhookForm.ts";

/**
 * Creates a webhook subscription: endpoint, optional description and event
 * types. Hands the created subscription and its secret, shown only once,
 * to `onCreated`; never closes while the platform has not answered, as
 * the secret would be lost.
 *
 * @param props Whether it is open, what gets the subscription and where focus goes back to.
 * @returns The dialog.
 */
export function CreateWebhookDialog(props: ICreateWebhookDialogProps): JSX.Element {
  const t = useWebhooksText();
  const form = useCreateWebhookForm(props.open, props.onCreated);
  const handleOpenChange = (open: boolean): void => {
    if (open || form.isPending) return;
    form.reset();
    props.onOpenChange(false);
  };
  return (
    <Dialog open={props.open} onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={t("formCancel")}
        onCloseAutoFocus={(event) => focusOnClose(event, props.returnFocusTo)}
      >
        <WebhookForm
          form={form}
          title={t.fixed("formTitle")}
          description={t.fixed("formDescription")}
          submit={t.fixed("formSubmit")}
          failureTitle={t.fixed("formFailed")}
          onCancel={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
