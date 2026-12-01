import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * Work inside the caller's tenant transaction.
 */
export interface TransactionInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
}
