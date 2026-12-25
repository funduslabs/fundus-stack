import type { IPlatformTransaction } from "./IPlatformTransaction.ts";
import type { IWithTenantTransactionArgs } from "./IWithTenantTransactionArgs.ts";

/**
 * What `runAsTenant` runs: the work of a tenant and the open transaction it
 * runs in.
 */
export interface IRunAsTenantArgs<TResult> extends IWithTenantTransactionArgs<TResult> {
  /** The open transaction. */
  readonly database: IPlatformTransaction;
}
