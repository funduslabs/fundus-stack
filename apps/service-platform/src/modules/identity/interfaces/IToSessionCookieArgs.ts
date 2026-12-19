import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The session cookie to set.
 */
export interface IToSessionCookieArgs {
  /** User sessions get `__Host-fundus_session`, operator sessions `__Host-fundus_operator_session`. */
  readonly realm: ISignInRealm;
  /** The token; empty to clear the cookie. */
  readonly token: string;
  /** Lifetime; `0` clears the cookie. */
  readonly maxAgeMs: number;
}
