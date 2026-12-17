import type { IssuedSession } from "./IssuedSession.ts";
import type { SignIn } from "./SignIn.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * What a sign-in operation returns to its handler: the sign-in and what
 * must reach the browser only this once.
 */
export interface SignInOutcome {
  /** The sign-in after the operation. */
  readonly signIn: SignIn;
  /** The tenant or the operator partition. */
  readonly realm: SignInRealm;
  /** The secret of a new interaction cookie, when the operation started an interaction. */
  readonly interactionSecret?: string;
  /** The session, when the sign-in completed. */
  readonly issuedSession?: IssuedSession;
  /** The `otpauth://` URI of an authenticator app being enrolled. */
  readonly otpauthUri?: string;
  /** Recovery codes of an authenticator app that was just activated. */
  readonly recoveryCodes?: readonly string[];
}
