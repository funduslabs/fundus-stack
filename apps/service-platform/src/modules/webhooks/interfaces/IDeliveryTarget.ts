import type { IWebhookDelivery } from "./IWebhookDelivery.ts";
import type { IWebhookSubscription } from "./IWebhookSubscription.ts";

/**
 * A delivery with the subscription it goes to; a delivery to an internal
 * subscriber has none.
 */
export interface IDeliveryTarget {
  /** The delivery. */
  readonly delivery: IWebhookDelivery;
  /** Its subscription, if it goes to a tenant subscription. */
  readonly subscription: IWebhookSubscription | undefined;
}
