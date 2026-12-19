/**
 * The products whose SpiceDB relationships to write and to delete.
 */
export interface IQueueEnabledRelationshipsArgs {
  /** Slugs of the products that are enabled: their relationships are written. */
  readonly enabled: readonly string[];
  /** Slugs of the products that are not enabled: their relationships are deleted. */
  readonly disabled: readonly string[];
}
