import {
  Alert,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { CreateWebhookFields } from "./CreateWebhookFields.tsx";
import { CreateWebhookFooter } from "./CreateWebhookFooter.tsx";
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
  const { i18n } = useHost();
  const form = useCreateWebhookForm(props.onCreated);
  const handleOpenChange = (open: boolean): void => {
    if (open || form.isPending) return;
    form.reset();
    props.onOpenChange(false);
  };
  return (
    <Dialog open={props.open} onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={i18n.t("webhooks.form.cancel")}
        onCloseAutoFocus={(event) => focusOnClose(event, props.returnFocusTo)}
      >
        <form noValidate onSubmit={form.handleSubmit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{i18n.t("webhooks.form.title")}</DialogTitle>
            <DialogDescription>{i18n.t("webhooks.form.description")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            {form.failure !== undefined && (
              <Alert tone="danger" role="alert" title={i18n.t("webhooks.form.failed")}>
                {form.failure}
              </Alert>
            )}
            <CreateWebhookFields draft={form.draft} fields={form.fields} onChange={form.handleChange} />
          </DialogBody>
          <CreateWebhookFooter isPending={form.isPending} onCancel={() => handleOpenChange(false)} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
