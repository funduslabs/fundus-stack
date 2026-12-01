import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * Whose next sign-in step to decide.
 */
export interface MfaStepInput extends RealmTransactionStep {
  /** The user or operator who proved the address. */
  readonly subjectId: string;
}
