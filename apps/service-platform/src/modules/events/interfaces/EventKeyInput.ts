/**
 * A delivered event named by the service that delivered it and the
 * `Idempotency-Key` it sent.
 */
export interface EventKeyInput {
  /** Slug of the service. */
  readonly producer: string;
  /** The id of the service's outbox entry. */
  readonly idempotencyKey: string;
}
