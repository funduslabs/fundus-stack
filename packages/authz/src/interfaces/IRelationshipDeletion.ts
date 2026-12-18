import type { IRelationshipFilter } from "./IRelationshipFilter.ts";

/**
 * Input of `deleteRelationships`: the relationships to remove.
 */
export interface IRelationshipDeletion {
  /** Which relationships. */
  readonly filter: IRelationshipFilter;
}
