import type { IWebhookDelivery } from "./IWebhookDelivery.ts";

/**
 * A claimed delivery to an internal subscriber.
 */
export interface IDeliverToInternalSubscriberArgs {
  /** The delivery as loaded before the attempt. */
  readonly delivery: IWebhookDelivery;
  /** Token of the claim that holds it. */
  readonly claimToken: string;
}
