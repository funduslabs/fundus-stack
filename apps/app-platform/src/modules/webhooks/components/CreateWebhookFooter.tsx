import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { ICreateWebhookFooterProps } from "../interfaces/ICreateWebhookFooterProps.ts";

/**
 * The buttons of the form that creates a webhook: cancel, and create.
 *
 * @param props Whether the platform has not answered yet, and what dismisses the form.
 * @returns The footer.
 */
export function CreateWebhookFooter({ isPending, onCancel }: ICreateWebhookFooterProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <DialogFooter>
      <Button type="button" variant="secondary" disabled={isPending} onClick={onCancel}>
        {t.fixed("formCancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending}>
        {t.fixed("formSubmit")}
      </Button>
    </DialogFooter>
  );
}
