import type { RelationshipsPatch } from "./RelationshipsPatch.ts";

/**
 * A product's batch of relationship updates.
 */
export interface ProductRelationshipsInput {
  /** The validated request body. */
  readonly patch: RelationshipsPatch;
}
