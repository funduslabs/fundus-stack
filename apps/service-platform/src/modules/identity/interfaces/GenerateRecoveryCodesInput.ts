import type { MfaFactor } from "./MfaFactor.ts";
import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * The authenticator app whose recovery codes are generated.
 */
export interface GenerateRecoveryCodesInput extends RealmTransactionStep {
  /** The active app. */
  readonly factor: MfaFactor;
}
