import type { ISessionCredential } from "../../../interfaces/ISessionCredential.ts";
import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";

/**
 * The signed-in user of the browser, from the `__Host-fundus_session` cookie.
 */
export interface IBrowserSession {
  /** The user as a principal, for permission checks. */
  readonly principal: IUserPrincipal;
  /** The session. */
  readonly credential: ISessionCredential;
}
