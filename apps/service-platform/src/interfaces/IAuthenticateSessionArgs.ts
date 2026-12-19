import type { ISignInRealm } from "./ISignInRealm.ts";

/**
 * A session cookie to authenticate.
 */
export interface IAuthenticateSessionArgs {
  /** The tenant of the host, or the operator partition. */
  readonly realm: ISignInRealm;
  /** The token from the cookie. */
  readonly token: string;
}
