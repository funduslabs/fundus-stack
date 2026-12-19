import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The common input of the steps a service runs inside its realm transaction.
 */
export interface IRealmTransactionStep {
  /** The open transaction of the realm. */
  readonly transaction: ITenantTransaction;
  /** The tenant or the operator partition. */
  readonly realm: ISignInRealm;
}
