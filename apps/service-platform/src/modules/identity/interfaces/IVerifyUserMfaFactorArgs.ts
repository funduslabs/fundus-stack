import type { IUserFactor } from "./IUserFactor.ts";

/**
 * The first code of a pending authenticator app of the user of the path.
 */
export interface IVerifyUserMfaFactorArgs extends IUserFactor {
  /** The six-digit code. */
  readonly code: string;
}
