import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { SignInRealm } from "./SignInRealm.ts";
import type { TenantTransaction } from "./TenantTransaction.ts";

/**
 * What `runRealmTransaction` runs: the realm and the work inside the
 * transaction, which commits on `ok(…)` and rolls back on `err(…)`.
 */
export interface RealmTransactionWork<TValue, TError extends IRequestError> {
  /** The tenant or the operator partition. */
  readonly realm: SignInRealm;
  /** Reads, writes and outbox messages of one state change. */
  readonly work: (transaction: TenantTransaction) => Promise<IResult<TValue, TError>>;
}
