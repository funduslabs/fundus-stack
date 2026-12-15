import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * A claimed delivery to an internal subscriber.
 */
export interface DeliveryToInternalSubscriberInput {
  /** The delivery as loaded before the attempt. */
  readonly delivery: WebhookDelivery;
  /** Token of the claim that holds it. */
  readonly claimToken: string;
}
