import type { IKeyRing } from "@fundusstack/secrets";
import type { MfaCodeInput } from "./MfaCodeInput.ts";
import type { SignInStep } from "./SignInStep.ts";

/**
 * The first code of an authenticator app enrolled during sign-in.
 */
export interface ActivateFactorInput extends SignInStep, MfaCodeInput {
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
