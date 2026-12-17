import type { SessionCredential } from "../../../interfaces/SessionCredential.ts";
import type { UserPrincipal } from "../../../interfaces/UserPrincipal.ts";

/**
 * The signed-in user of the browser, from the `__Host-fundus_session` cookie.
 */
export interface BrowserSession {
  /** The user as a principal, for permission checks. */
  readonly principal: UserPrincipal;
  /** The session. */
  readonly credential: SessionCredential;
}
