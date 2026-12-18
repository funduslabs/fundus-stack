/**
 * What `applyQueuedRelationships` achieved.
 */
export interface IQueuedRelationshipsOutcome {
  /**
   * With `messageIds`: `true` when each of those messages was processed
   * (or already purged after processing), `false` when one is `dead` or
   * still pending. Without: `true` when no relationship change of the
   * tenant is pending any more. `false` also when a change failed (it
   * waits in backoff and holds back younger ones), another replica
   * held one for its whole lease without delivering it, or the database failed. A caller whose
   * answer depends on a revoke treats `false` as an error.
   */
  readonly isApplied: boolean;
}
