/**
 * A delivered event named by id.
 */
export interface EventIdInput {
  /** The event id from the product's outbox. */
  readonly eventId: string;
}
