import type { RelationshipFilter } from "@funduslabs/authz";

/**
 * An outbox message that deletes the SpiceDB relationships a filter
 * selects, e.g. every relationship of a deleted team.
 */
export interface OutboxRelationshipDeletePayload {
  /** Kind of the message. */
  readonly kind: "relationshipDelete";
  /** The relationships to delete. */
  readonly filter: RelationshipFilter;
}
