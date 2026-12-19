import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Work inside the caller's tenant transaction.
 */
export interface IAssertOwnerRemainsArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
}
