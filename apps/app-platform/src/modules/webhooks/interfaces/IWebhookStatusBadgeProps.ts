import type { IWebhookSubscription } from "@fundusstack/platform-sdk";

/** Props of `WebhookStatusBadge`. */
export interface IWebhookStatusBadgeProps {
  /** The subscription whose status the badge shows. */
  readonly subscription: IWebhookSubscription;
}
