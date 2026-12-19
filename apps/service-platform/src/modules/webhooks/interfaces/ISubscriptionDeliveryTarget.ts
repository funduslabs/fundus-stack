import type { IWebhookDelivery } from "./IWebhookDelivery.ts";
import type { IWebhookSubscription } from "./IWebhookSubscription.ts";

/**
 * A delivery to a tenant subscription with that subscription.
 */
export interface ISubscriptionDeliveryTarget {
  /** The delivery. */
  readonly delivery: IWebhookDelivery;
  /** Its subscription. */
  readonly subscription: IWebhookSubscription;
}
