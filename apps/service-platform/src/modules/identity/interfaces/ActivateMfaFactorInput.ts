import type { IKeyRing } from "@fundusstack/secrets";
import type { MfaFactor } from "./MfaFactor.ts";
import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * A pending authenticator app to activate with its first code.
 */
export interface ActivateMfaFactorInput extends RealmTransactionStep {
  /** The pending app. */
  readonly factor: MfaFactor;
  /** The six-digit code the user entered. */
  readonly code: string;
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
