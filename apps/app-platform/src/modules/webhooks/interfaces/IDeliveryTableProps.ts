import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import type { IRedelivery } from "./IRedelivery.ts";

/** Props of `DeliveryTable`. */
export interface IDeliveryTableProps {
  /** The deliveries read so far. */
  readonly rows: readonly IWebhookDelivery[];
  /** Whether the first page is being read. */
  readonly isLoading: boolean;
  /** Whether the subscription is active; only an active one redelivers. */
  readonly isActive: boolean;
  /** The deliveries being redelivered, and what redelivers one. */
  readonly redelivery: IRedelivery;
}
