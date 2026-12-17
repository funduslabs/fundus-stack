import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The session cookie to set.
 */
export interface SessionCookieInput {
  /** User sessions get `__Host-fundus_session`, operator sessions `__Host-fundus_operator_session`. */
  readonly realm: SignInRealm;
  /** The token; empty to clear the cookie. */
  readonly token: string;
  /** Lifetime; `0` clears the cookie. */
  readonly maxAgeMs: number;
}
