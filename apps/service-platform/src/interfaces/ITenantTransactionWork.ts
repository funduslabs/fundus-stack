import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * What `runTenantTransaction` runs: the tenant and the work inside the
 * transaction, which commits on `ok(…)` and rolls back on `err(…)`.
 */
export interface ITenantTransactionWork<TValue, TError extends IRequestError> {
  /** The tenant of the transaction, from the resolved host or the verified token, never from a request body. */
  readonly tenantId: string;
  /** Reads, writes and outbox messages of one state change. */
  readonly work: (transaction: ITenantTransaction) => Promise<IResult<TValue, TError>>;
}
