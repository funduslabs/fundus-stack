import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * Whose next sign-in step to decide.
 */
export interface IDecideMfaStepArgs extends IRealmTransactionStep {
  /** The user or operator who proved the address. */
  readonly subjectId: string;
}
