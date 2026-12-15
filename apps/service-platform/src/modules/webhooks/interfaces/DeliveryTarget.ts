import type { WebhookDelivery } from "./WebhookDelivery.ts";
import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * A delivery with the subscription it goes to; a delivery to an internal
 * subscriber has none.
 */
export interface DeliveryTarget {
  /** The delivery. */
  readonly delivery: WebhookDelivery;
  /** Its subscription, if it goes to a tenant subscription. */
  readonly subscription: WebhookSubscription | undefined;
}
