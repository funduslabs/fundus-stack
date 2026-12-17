import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The common input of the steps a service runs inside its realm transaction.
 */
export interface RealmTransactionStep {
  /** The open transaction of the realm. */
  readonly transaction: TenantTransaction;
  /** The tenant or the operator partition. */
  readonly realm: SignInRealm;
}
