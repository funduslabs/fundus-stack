/**
 * What the final deletion reads of its tenant.
 */
export interface TenantBeingDeleted {
  /** When the tenant was marked for deletion. */
  readonly markedForDeletionAt: Date | null;
  /** When `platform.tenant.purge_due` was last emitted. */
  readonly purgeDueAt: Date | null;
}
