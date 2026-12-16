/** How `events.publish` delivers an event. */
export interface PublishEventOptions {
  /**
   * The `Idempotency-Key`: the id of the outbox entry, the same on every
   * retry of it. The id of the event when absent.
   */
  readonly idempotencyKey?: string;
}
