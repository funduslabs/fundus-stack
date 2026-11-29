import type { SignInRealm } from "./SignInRealm.ts";

/**
 * The session cookie to set.
 */
export interface SessionCookieInput {
  /** User sessions get `fundus_session`, operator sessions `fundus_operator_session`. */
  readonly realm: SignInRealm;
  /** The token; empty to clear the cookie. */
  readonly token: string;
  /** Lifetime; `0` clears the cookie. */
  readonly maxAgeMs: number;
}
