import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * An outbox message that delivers a `IEventEnvelope` to one event target.
 */
export interface IOutboxEventPayload {
  /** Kind of the message. */
  readonly kind: "event";
  /** Name of the event target; absent in messages of an outbox with a single target. */
  readonly target?: string;
  /** The event, as delivered. */
  readonly event: IEventEnvelope;
}
