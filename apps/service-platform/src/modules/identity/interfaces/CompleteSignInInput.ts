import type { SignInStep } from "./SignInStep.ts";

/**
 * What `completeSignIn` needs.
 */
export interface CompleteSignInInput extends SignInStep {
  /** Whether an authenticator or recovery code was verified. */
  readonly mfa: boolean;
}
