/**
 * An outbox message that deletes the SpiceDB relationships a filter
 * selects, e.g. every relationship of a deleted resource.
 */
export interface IOutboxRelationshipDeletePayload<TFilter> {
  /** Kind of the message. */
  readonly kind: "relationshipDelete";
  /** The relationships to delete. */
  readonly filter: TFilter;
  /** The product's resource the ZedToken of the delete belongs to. */
  readonly resource?: string;
}
