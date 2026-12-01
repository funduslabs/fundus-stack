import type { SignInRequestInput } from "./SignInRequestInput.ts";

/**
 * An authenticator app to enrol during sign-in.
 */
export interface EnrollMfaInput extends SignInRequestInput {
  /** Name for the authenticator app. */
  readonly name: string;
}
