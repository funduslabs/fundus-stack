import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IMfaCode } from "./IMfaCode.ts";
import type { ISignInStep } from "./ISignInStep.ts";

/**
 * The first code of an authenticator app enrolled during sign-in.
 */
export interface IActivatePendingFactorArgs extends ISignInStep, IMfaCode {
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
