import type { EventEnvelope } from "@funduslabs/core";

/**
 * One delivery of an event to an event target.
 */
export interface EventDelivery {
  /** Id of the outbox message. */
  readonly messageId: string;
  /** Attempts including this one. */
  readonly attempts: number;
  /** The event; its `tenantId` is the message's tenant. */
  readonly event: EventEnvelope;
}
