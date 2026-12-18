/**
 * A relationship delete to queue with a state change.
 */
export interface IEnqueueRelationshipDeleteArgs<TFilter> {
  /** The relationships to delete. */
  readonly filter: TFilter;
  /** The product's resource the ZedToken of the delete belongs to; handed to the relationship target. */
  readonly resource?: string;
}
