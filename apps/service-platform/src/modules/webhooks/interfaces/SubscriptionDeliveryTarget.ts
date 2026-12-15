import type { WebhookDelivery } from "./WebhookDelivery.ts";
import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * A delivery to a tenant subscription with that subscription.
 */
export interface SubscriptionDeliveryTarget {
  /** The delivery. */
  readonly delivery: WebhookDelivery;
  /** Its subscription. */
  readonly subscription: WebhookSubscription;
}
