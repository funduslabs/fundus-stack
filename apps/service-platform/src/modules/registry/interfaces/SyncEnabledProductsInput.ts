import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TransactionInput } from "../../../interfaces/TransactionInput.ts";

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
  /** Takes people-only permissions from the service accounts and teams of the tenant (access). */
  readonly dropNonPersonAssignments: (context: ApplicationContext, input: TransactionInput) => Promise<void>;
}
