import type { ReadRelationshipsFilter, StoredRelationship } from "@fundusstack/authz";

/**
 * Relationships to read and delete for good: those of a filter that a predicate keeps.
 */
export interface MatchingDeletionInput {
  /** The SpiceDB filter of the read. */
  readonly filter: ReadRelationshipsFilter;
  /** Whether to delete a relationship the filter matched. */
  readonly isDoomed: (relationship: StoredRelationship) => boolean;
}
