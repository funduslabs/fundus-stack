import type { TenantTransaction } from "./TenantTransaction.ts";

/**
 * What `withTenantTransaction` runs: the tenant and the work inside the
 * transaction.
 */
export interface TenantTransactionInput<TResult> {
  /** The tenant of the transaction, from the resolved host or the verified token, never from a request body. */
  readonly tenantId: string;
  /** Reads, writes and outbox messages of one state change; the transaction commits when it resolves. */
  readonly work: (transaction: TenantTransaction) => Promise<TResult>;
}
