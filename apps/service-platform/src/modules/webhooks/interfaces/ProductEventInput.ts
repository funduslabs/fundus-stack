import type { EventEnvelope } from "@fundusstack/core";

/**
 * An event and a product that might receive it.
 */
export interface ProductEventInput {
  /** Slug of the product. */
  readonly product: string;
  /** The event. */
  readonly event: EventEnvelope;
}
