import { Button, DialogFooter } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICreateWebhookFooterProps } from "../interfaces/ICreateWebhookFooterProps.ts";

/**
 * The buttons of the form that creates a webhook: cancel, and create.
 *
 * @param props Whether the platform has not answered yet, and what dismisses the form.
 * @returns The footer.
 */
export function CreateWebhookFooter({ isPending, onCancel }: ICreateWebhookFooterProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <DialogFooter>
      <Button type="button" variant="secondary" disabled={isPending} onClick={onCancel}>
        {i18n.t("webhooks.form.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending}>
        {i18n.t("webhooks.form.submit")}
      </Button>
    </DialogFooter>
  );
}
