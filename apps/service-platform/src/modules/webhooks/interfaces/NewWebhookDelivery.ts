import type { FundusEvent } from "@fundusstack/core";

/**
 * A delivery of one event to one subscription, to schedule.
 */
export interface NewWebhookDelivery {
  /** Id, `whd_…`. */
  readonly id: string;
  /** The subscription. */
  readonly subscriptionId: string;
  /** The event. */
  readonly event: FundusEvent;
  /** The delivery this one repeats, for a redelivery. */
  readonly redeliveryOf?: string;
}
