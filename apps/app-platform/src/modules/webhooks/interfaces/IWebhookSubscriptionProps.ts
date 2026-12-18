import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** Props of the parts of a subscription's page that show the subscription as read. */
export interface IWebhookSubscriptionProps {
  /** The subscription with its ETag. */
  readonly subscription: IVersionedWebhookSubscription;
}
