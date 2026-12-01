import type { MfaCodeInput } from "./MfaCodeInput.ts";
import type { SignInStep } from "./SignInStep.ts";

/**
 * The first code of an authenticator app enrolled during sign-in.
 */
export interface ActivateFactorInput extends SignInStep, MfaCodeInput {}
