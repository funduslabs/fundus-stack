import type { EventEnvelope } from "@funduslabs/core";

/**
 * A delivery of one event to one webhook subscriber of a product, to schedule.
 */
export interface NewProductDelivery {
  /** Id, `whp_…`. */
  readonly id: string;
  /** Slug of the product. */
  readonly product: string;
  /** URL of the product's subscriber. */
  readonly url: string;
  /** The event. */
  readonly event: EventEnvelope;
}
