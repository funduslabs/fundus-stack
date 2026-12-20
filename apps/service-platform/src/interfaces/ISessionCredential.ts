/**
 * The credential a request was authenticated with: a browser session.
 * Bearer tokens are a `TokenCredential`.
 */
export interface ISessionCredential {
  /** Kind of credential. */
  readonly type: "session";
  /** Id of the session. */
  readonly sessionId: string;
  /** Last time a factor was proven in the session. */
  readonly authenticatedAt: Date;
  /** Whether an authenticator or recovery code was verified in the session. */
  readonly hasMfa: boolean;
  /** How the session was signed in: `email_code`, or `sso` with an identity provider. */
  readonly method: "email_code" | "sso";
  /** The authentication methods the identity provider reported for a single sign-on; null otherwise. */
  readonly amr: readonly string[] | null;
}
