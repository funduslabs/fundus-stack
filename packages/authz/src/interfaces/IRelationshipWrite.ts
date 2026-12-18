import type { IRelationshipUpdate } from "./IRelationshipUpdate.ts";

/**
 * Input of `writeRelationships`: changes applied atomically.
 */
export interface IRelationshipWrite {
  /** The changes. */
  readonly updates: readonly IRelationshipUpdate[];
}
