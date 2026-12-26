import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IMfaFactor } from "./IMfaFactor.ts";
import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * A pending authenticator app to activate with its first code.
 */
export interface IActivateMfaFactorArgs extends IRealmTransactionStep {
  /** The pending app. */
  readonly factor: IMfaFactor;
  /** The six-digit code the user entered. */
  readonly code: string;
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
