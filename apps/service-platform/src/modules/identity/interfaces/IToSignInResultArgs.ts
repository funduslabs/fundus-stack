import type { ISignInOutcome } from "./ISignInOutcome.ts";

/**
 * What `toSignInResult` turns into the response of a sign-in operation.
 */
export interface IToSignInResultArgs {
  /** The outcome of the service. */
  readonly outcome: ISignInOutcome;
  /** The documented success status, `200` or `201`. */
  readonly status: 200 | 201;
}
