import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRowReturnFocus } from "../../../hooks/useRowReturnFocus.ts";
import { useEditWebhookForm } from "../hooks/useEditWebhookForm.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IEditWebhookDialogProps } from "../interfaces/IEditWebhookDialogProps.ts";
import { focusOnClose } from "../services/focusOnClose.ts";
import { WebhookForm } from "./WebhookForm.tsx";

/**
 * Changes the endpoint, description and event types of a webhook; its
 * secret and its delivery log stay. Render it only while it is open, so the
 * form starts with the current values each time.
 *
 * @param props The subscription, what closes the dialog and where focus goes back to.
 * @returns The dialog.
 */
export function EditWebhookDialog({
  subscription,
  onClose,
  returnFocusTo,
}: IEditWebhookDialogProps): JSX.Element {
  const t = useWebhooksText();
  const focus = useRowReturnFocus();
  const form = useEditWebhookForm(subscription, onClose);
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen && !form.isPending) onClose();
  }
  function handleCloseAutoFocus(event: Event): void {
    if (returnFocusTo === undefined) focus.onCloseAutoFocus(event);
    else focusOnClose(event, returnFocusTo);
  }
  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={t("formCancel")}
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <WebhookForm
          form={form}
          title={t.fixed("formEditTitle")}
          description={t.fixed("formEditDescription")}
          submit={t.fixed("formSave")}
          failureTitle={t.fixed("detailActionFailed")}
          onCancel={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
