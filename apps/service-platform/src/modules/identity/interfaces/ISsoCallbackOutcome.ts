import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { IIssuedSession } from "./IIssuedSession.ts";

/**
 * Where the callback of single sign-on sends the browser, with the session
 * of a sign-in that completed.
 */
export interface ISsoCallbackOutcome {
  /** The return path of the sign-in, or the sign-in screen with `error=sso_failed`. */
  readonly location: string;
  /** The realm of the session cookie. */
  readonly realm: ISignInRealm;
  /** The session, when the sign-in completed. */
  readonly issuedSession?: IIssuedSession;
}
