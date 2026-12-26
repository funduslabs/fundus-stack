import type { IReadRelationshipsFilter, IRelationship } from "@fundusstack/server-sdk/spicedb";

/**
 * Relationships to read and delete for good: those of a filter that a predicate keeps.
 */
export interface IDeleteMatchingRelationshipsArgs {
  /** The SpiceDB filter of the read. */
  readonly filter: IReadRelationshipsFilter;
  /** Whether to delete a relationship the filter matched. */
  readonly isDoomed: (relationship: IRelationship) => boolean;
}
