import type { RelationshipFilter } from "./RelationshipFilter.ts";

/**
 * Input of `deleteRelationships`: the relationships to remove.
 */
export interface DeleteRelationshipsInput {
  /** Which relationships. */
  readonly filter: RelationshipFilter;
}
