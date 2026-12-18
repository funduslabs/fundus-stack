/**
 * An outbox message with the SpiceDB relationship updates of a state
 * change (ADR G-0011 §7.4.10).
 */
export interface IOutboxRelationshipWritePayload<TUpdate> {
  /** Kind of the message. */
  readonly kind: "relationshipWrite";
  /** The updates, applied atomically. */
  readonly updates: readonly TUpdate[];
  /** The product's resource the ZedToken of the write belongs to. */
  readonly resource?: string;
}
