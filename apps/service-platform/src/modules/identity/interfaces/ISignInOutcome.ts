import type { IIssuedSession } from "./IIssuedSession.ts";
import type { ISignIn } from "./ISignIn.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * What a sign-in operation returns to its handler: the sign-in and what
 * must reach the browser only this once.
 */
export interface ISignInOutcome {
  /** The sign-in after the operation. */
  readonly signIn: ISignIn;
  /** The tenant or the operator partition. */
  readonly realm: ISignInRealm;
  /** The secret of a new interaction cookie, when the operation started an interaction. */
  readonly interactionSecret?: string;
  /** The session, when the sign-in completed. */
  readonly issuedSession?: IIssuedSession;
  /** The token by which the browser is known at its next sign-in, when the sign-in completed. */
  readonly knownBrowserToken?: string;
  /** The `otpauth://` URI of an authenticator app being enrolled. */
  readonly otpauthUri?: string;
  /** Recovery codes of an authenticator app that was just activated. */
  readonly recoveryCodes?: readonly string[];
  /** Where a single sign-on sends the browser: the authorization endpoint of the identity provider. */
  readonly redirectUri?: string;
}
