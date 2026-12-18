import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import type { IRedelivery } from "./IRedelivery.ts";

/** Props of `RedeliverButton`. */
export interface IRedeliverButtonProps {
  /** The delivery of the row. */
  readonly delivery: IWebhookDelivery;
  /** Whether the subscription is active; only an active one redelivers. */
  readonly isActive: boolean;
  /** The deliveries being redelivered, and what redelivers one. */
  readonly redelivery: IRedelivery;
}
