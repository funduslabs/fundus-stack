import type { RelationshipUpdatesCreate } from "./RelationshipUpdatesCreate.ts";

/**
 * A product's batch of relationship updates.
 */
export interface ProductRelationshipsInput {
  /** The updates of the request document. */
  readonly batch: RelationshipUpdatesCreate;
}
