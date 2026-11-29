import type { RealmTransactionStep } from "./RealmTransactionStep.ts";
import type { SignIn } from "./SignIn.ts";

/**
 * A step on a loaded sign-in inside its realm transaction.
 */
export interface SignInStep extends RealmTransactionStep {
  /** The sign-in, locked for the transaction. */
  readonly signIn: SignIn;
}
