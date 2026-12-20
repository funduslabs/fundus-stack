import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * Input of `mayCompleteEmailCode`.
 */
export interface IMayCompleteEmailCodeArgs extends IRealmTransactionStep {
  /** The user or operator the sign-in was started for. */
  readonly subjectId: string;
}
