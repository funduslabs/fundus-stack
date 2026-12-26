import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignInRealm } from "./ISignInRealm.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * What `runRealmTransaction` runs: the realm and the work inside the
 * transaction, which commits on `ok(…)` and rolls back on `err(…)`.
 */
export interface IRealmTransactionWork<TValue, TError extends IRequestError> {
  /** The tenant or the operator partition. */
  readonly realm: ISignInRealm;
  /** Reads, writes and outbox messages of one state change. */
  readonly work: (transaction: ITenantTransaction) => Promise<IResult<TValue, TError>>;
}
