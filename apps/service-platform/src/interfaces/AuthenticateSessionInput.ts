import type { SignInRealm } from "./SignInRealm.ts";

/**
 * A session cookie to authenticate.
 */
export interface AuthenticateSessionInput {
  /** The tenant of the host, or the operator partition. */
  readonly realm: SignInRealm;
  /** The token from the cookie. */
  readonly token: string;
}
