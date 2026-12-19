import type { ISignInRequest } from "./ISignInRequest.ts";

/**
 * The emailed code to verify.
 */
export interface IVerifyEmailCodeSignInArgs extends ISignInRequest {
  /** The 6 digits as entered. */
  readonly code: string;
}
