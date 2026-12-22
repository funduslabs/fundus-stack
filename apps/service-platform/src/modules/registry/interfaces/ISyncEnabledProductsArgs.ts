import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";

/**
 * What `syncEnabledProducts` works on.
 */
export interface ISyncEnabledProductsArgs {
  /** The ids of every tenant, in any state, which the composition root reads from the tenancy module. */
  readonly tenantIds: readonly string[];
  /**
   * Tells whether the tenant of the transaction may still be written, and
   * holds it until the transaction ends.
   */
  readonly isTenantChangeable: (transaction: ITenantTransaction) => Promise<boolean>;
  /** Takes people-only permissions from the service accounts and teams of the tenant (access). */
  readonly dropNonPersonAssignments: (input: ITransaction) => Promise<void>;
  /** Queues again the role permissions of the tenant that the outbox gave up (access). */
  readonly restoreRolePermissions: (input: ITransaction) => Promise<void>;
}
