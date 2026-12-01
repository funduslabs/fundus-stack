import type { SignInStep } from "./SignInStep.ts";

/**
 * A wrong code entered in a sign-in.
 */
export interface SignInFailureInput extends SignInStep {
  /** The member of the request body that held the wrong code. */
  readonly pointer: string;
}
