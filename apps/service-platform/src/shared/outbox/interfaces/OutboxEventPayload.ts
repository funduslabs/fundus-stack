import type { FundusEvent } from "@fundusstack/core";

/**
 * An outbox message that carries the `FundusEvent` of a state change.
 */
export interface OutboxEventPayload {
  /** Kind of the message. */
  readonly kind: "event";
  /** The event, as delivered to subscribers. */
  readonly event: FundusEvent;
}
