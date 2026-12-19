import type { IRelationshipUpdatesCreate } from "./IRelationshipUpdatesCreate.ts";

/**
 * A product's batch of relationship updates.
 */
export interface IWriteProductRelationshipsArgs {
  /** The updates of the request document. */
  readonly batch: IRelationshipUpdatesCreate;
}
