import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * Work inside the caller's tenant transaction.
 */
export interface TransactionInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
}
