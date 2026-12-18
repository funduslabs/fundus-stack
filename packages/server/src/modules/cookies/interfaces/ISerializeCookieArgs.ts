/**
 * One cookie to set or clear.
 */
export interface ISerializeCookieArgs {
  /** Cookie name, e.g. `__Host-fundus_session`. */
  readonly name: string;
  /** Cookie value; empty to clear it. */
  readonly value: string;
  /** Path the browser sends it to. */
  readonly path: string;
  /** Lifetime in milliseconds; `0` clears the cookie, absent makes it a browser-session cookie. */
  readonly maxAgeMs?: number;
  /** `Lax` for tenant origins, `Strict` for the operator session. */
  readonly sameSite: "Lax" | "Strict";
}
