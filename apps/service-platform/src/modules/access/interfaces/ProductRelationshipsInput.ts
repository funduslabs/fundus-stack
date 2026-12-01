import type { RelationshipsPatch } from "../../../generated/interfaces/RelationshipsPatch.ts";

/**
 * A product's batch of relationship updates.
 */
export interface ProductRelationshipsInput {
  /** The validated request body. */
  readonly patch: RelationshipsPatch;
}
