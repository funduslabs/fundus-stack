import type { WebhookDelivery } from "./WebhookDelivery.ts";
import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * A delivery with the subscription it goes to.
 */
export interface DeliveryTarget {
  /** The delivery. */
  readonly delivery: WebhookDelivery;
  /** Its subscription. */
  readonly subscription: WebhookSubscription;
}
