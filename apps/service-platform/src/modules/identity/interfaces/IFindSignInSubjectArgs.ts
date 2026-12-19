import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * An address to find the signing-in user or operator for.
 */
export interface IFindSignInSubjectArgs extends IRealmTransactionStep {
  /** The address, lower case. */
  readonly email: string;
}
