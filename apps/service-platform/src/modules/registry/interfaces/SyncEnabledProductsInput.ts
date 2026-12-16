import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * What `syncEnabledProducts` works on.
 */
export interface SyncEnabledProductsInput {
  /** The ids of every tenant, in any state, which the composition root reads from the tenancy module. */
  readonly tenantIds: readonly string[];
  /**
   * Tells whether the tenant of the transaction may still be written, and
   * holds it until the transaction ends.
   */
  readonly isTenantChangeable: (transaction: TenantTransaction) => Promise<boolean>;
}
