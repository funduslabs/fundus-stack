/**
 * The credential a request was authenticated with: a browser session.
 * Bearer tokens are a `TokenCredential`.
 */
export interface SessionCredential {
  /** Kind of credential. */
  readonly type: "session";
  /** Id of the session (`ses_…` or `oss_…`). */
  readonly sessionId: string;
  /** Last time a factor was proven in the session. */
  readonly authenticatedAt: Date;
  /** Whether an authenticator or recovery code was verified in the session. */
  readonly mfa: boolean;
}
