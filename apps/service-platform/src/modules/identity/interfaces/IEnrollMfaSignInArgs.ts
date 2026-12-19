import type { ISignInRequest } from "./ISignInRequest.ts";

/**
 * An authenticator app to enrol during sign-in.
 */
export interface IEnrollMfaSignInArgs extends ISignInRequest {
  /** Name for the authenticator app. */
  readonly name: string;
}
