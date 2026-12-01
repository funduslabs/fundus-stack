import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * An address to find the signing-in user or operator for.
 */
export interface SignInSubjectInput extends RealmTransactionStep {
  /** The address, lower case. */
  readonly email: string;
}
