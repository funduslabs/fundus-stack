import type { IMfaFactor } from "./IMfaFactor.ts";
import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * The authenticator app whose recovery codes are generated.
 */
export interface IGenerateRecoveryCodesArgs extends IRealmTransactionStep {
  /** The active app. */
  readonly factor: IMfaFactor;
}
