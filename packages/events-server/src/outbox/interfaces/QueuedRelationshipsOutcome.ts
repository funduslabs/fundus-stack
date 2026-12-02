/**
 * What `applyQueuedRelationships` achieved.
 */
export interface QueuedRelationshipsOutcome {
  /**
   * `true` when no relationship change of the tenant is pending any more;
   * `false` when one failed (it waits in backoff and holds back younger
   * ones), another replica did not finish in time, or the database failed.
   * A caller whose answer depends on a revoke may treat `false` as an error.
   */
  readonly applied: boolean;
}
