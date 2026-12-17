import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { SignInRealm } from "./SignInRealm.ts";

/**
 * What `withRealmTransaction` runs.
 */
export interface RealmTransactionInput<TResult> {
  /** The tenant or the operator partition. */
  readonly realm: SignInRealm;
  /** The work inside the transaction. */
  readonly work: (transaction: TenantTransaction) => Promise<TResult>;
}
