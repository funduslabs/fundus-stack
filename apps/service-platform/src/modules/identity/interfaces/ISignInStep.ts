import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";
import type { ISignIn } from "./ISignIn.ts";

/**
 * A step on a loaded sign-in inside its realm transaction.
 */
export interface ISignInStep extends IRealmTransactionStep {
  /** The sign-in, locked for the transaction. */
  readonly signIn: ISignIn;
}
