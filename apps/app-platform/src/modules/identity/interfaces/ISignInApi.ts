import type { IMfaSubmission } from "@fundusstack/module-sdk/components";
import type { ISignInDocument } from "./ISignInDocument.ts";
import type { ISignInOffer } from "./ISignInOffer.ts";

/** The platform's sign-in interaction API, as the sign-in and invitation screens call it. */
export interface ISignInApi {
  /** Starts a sign-in with an email address (`POST /auth/sign-ins`). */
  readonly start: (email: string) => Promise<ISignInDocument>;
  /** The sign-in methods and the privacy notice of the address (`GET /auth/sign-in-methods`); the email code alone when they cannot be read. */
  readonly methods: () => Promise<ISignInOffer>;
  /**
   * Starts a single sign-on with an identity provider (`POST /auth/sign-ins` with `method: sso`); its
   * `meta.redirectUri` is the provider's address, and the browser comes back to `returnTo`.
   */
  readonly startSso: (identityProviderId: string, returnTo: string) => Promise<ISignInDocument>;
  /** Reads a sign-in (`GET /auth/sign-ins/{id}`). */
  readonly read: (id: string) => Promise<ISignInDocument>;
  /** Checks the code of the email. */
  readonly verifyEmailCode: (id: string, code: string) => Promise<ISignInDocument>;
  /** Sends the code of the email again. */
  readonly resendCode: (id: string) => Promise<ISignInDocument>;
  /** Starts the enrolment of an authenticator app with its name. */
  readonly enrollMfa: (id: string, name: string) => Promise<ISignInDocument>;
  /** Checks a code of an authenticator app or a recovery code. */
  readonly verifyMfa: (id: string, submission: IMfaSubmission) => Promise<ISignInDocument>;
  /** Accepts an invitation with the name others see. */
  readonly acceptInvitation: (token: string, displayName: string) => Promise<ISignInDocument>;
  /** Whether the browser has a session (`GET /auth/sessions/current`). */
  readonly hasSession: () => Promise<boolean>;
  /** The address of the session's user (`GET /auth/me`); `undefined` without a session. */
  readonly sessionEmail: () => Promise<string | undefined>;
}
