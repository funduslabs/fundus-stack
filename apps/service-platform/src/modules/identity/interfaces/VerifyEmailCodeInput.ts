import type { SignInRequestInput } from "./SignInRequestInput.ts";

/**
 * The emailed code to verify.
 */
export interface VerifyEmailCodeInput extends SignInRequestInput {
  /** The 6 digits as entered. */
  readonly code: string;
}
