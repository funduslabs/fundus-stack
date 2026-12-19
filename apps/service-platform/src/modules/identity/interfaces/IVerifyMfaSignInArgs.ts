import type { IMfaCode } from "./IMfaCode.ts";
import type { ISignInRequest } from "./ISignInRequest.ts";

/**
 * The second factor of a sign-in to verify.
 */
export interface IVerifyMfaSignInArgs extends ISignInRequest, IMfaCode {}
