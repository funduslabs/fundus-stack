/**
 * What `syncEnabledProducts` works on.
 */
export interface SyncEnabledProductsInput {
  /** The ids of every tenant, in any state, which the composition root reads from the tenancy module. */
  readonly tenantIds: readonly string[];
}
