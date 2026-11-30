import type { RelationshipUpdate } from "./RelationshipUpdate.ts";

/**
 * Input of `writeRelationships`: changes applied atomically.
 */
export interface WriteRelationshipsInput {
  /** The changes. */
  readonly updates: readonly RelationshipUpdate[];
}
