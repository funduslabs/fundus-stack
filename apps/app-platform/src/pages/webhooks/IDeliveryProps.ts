import type { WebhookDelivery } from "@fundusstack/platform-sdk";

/** Props of a cell of the delivery log. */
export interface IDeliveryProps {
  /** The delivery of the row. */
  readonly delivery: WebhookDelivery;
}
