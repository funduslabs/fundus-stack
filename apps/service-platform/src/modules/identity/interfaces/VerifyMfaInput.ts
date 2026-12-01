import type { MfaCodeInput } from "./MfaCodeInput.ts";
import type { SignInRequestInput } from "./SignInRequestInput.ts";

/**
 * The second factor of a sign-in to verify.
 */
export interface VerifyMfaInput extends SignInRequestInput, MfaCodeInput {}
