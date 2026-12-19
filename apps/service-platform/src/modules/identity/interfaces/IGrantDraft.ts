/**
 * What a new grant and its code are bound to.
 */
export interface IGrantDraft {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly applicationId: string;
  /** The browser session. */
  readonly sessionId: string;
  /** `redirect_uri` of the request. */
  readonly redirectUri: string;
  /** PKCE challenge. */
  readonly codeChallenge: string;
  /** `resource`, or null. */
  readonly resource: string | null;
  /** Product of `resource`, or null. */
  readonly product: string | null;
  /** Identity claims. */
  readonly claims: readonly string[];
  /** `nonce`, or null. */
  readonly nonce: string | null;
  /** `auth_time`. */
  readonly authenticatedAt: Date;
  /** `amr`. */
  readonly amr: readonly string[];
}
