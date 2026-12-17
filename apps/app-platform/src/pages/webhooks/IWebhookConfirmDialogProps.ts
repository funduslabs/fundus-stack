import type { IWebhookConfirmation } from "./IWebhookConfirmation.ts";

/** Props of `WebhookConfirmDialog`. */
export interface IWebhookConfirmDialogProps {
  /** The state of the confirmation. */
  readonly confirmation: IWebhookConfirmation;
  /** The endpoint of the subscription. */
  readonly url: string | undefined;
}
