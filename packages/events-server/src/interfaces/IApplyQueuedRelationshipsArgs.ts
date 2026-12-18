/**
 * Names the tenant whose outbox messages to work off.
 */
export interface IApplyQueuedRelationshipsArgs {
  /** The tenant of the state change that queued them. */
  readonly tenantId: string;
  /**
   * The relationship messages the caller queued (ids from
   * `enqueueRelationshipWrite` and `enqueueRelationshipDelete`): `applied`
   * is then `true` only when each of them was processed.
   */
  readonly messageIds?: readonly string[];
}
