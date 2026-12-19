import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Work inside the caller's tenant transaction.
 */
export interface ITransaction {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
}
