import type { IWebhookRowActions } from "./IWebhookRowActions.ts";

/** Props of `WebhookRowDialogs`. */
export interface IWebhookRowDialogsProps {
  /** The menu of the rows. */
  readonly actions: IWebhookRowActions;
}
