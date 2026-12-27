/**
 * Relationship updates to queue with a state change.
 */
export interface IEnqueueRelationshipWriteArgs<TUpdate> {
  /** The updates, applied atomically; prefer `touch`, which a retry repeats safely. */
  readonly updates: readonly TUpdate[];
  /** The product's resource the ZedToken of the write belongs to; handed to the relationship target. */
  readonly resource?: string;
}
