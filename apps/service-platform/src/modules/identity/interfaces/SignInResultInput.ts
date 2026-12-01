import type { SignInOutcome } from "./SignInOutcome.ts";

/**
 * What `toSignInResult` turns into the response of a sign-in operation.
 */
export interface SignInResultInput {
  /** The outcome of the service. */
  readonly outcome: SignInOutcome;
  /** The documented success status, `200` or `201`. */
  readonly status: 200 | 201;
}
