/**
 * An authorization code the stub authorization server of the tests issued.
 */
export interface StubOAuthCode {
  /** The PKCE code challenge it was requested with. */
  readonly challenge: string;
  /** The client it was issued to. */
  readonly clientId: string;
  /** The redirect URI it was requested with. */
  readonly redirectUri: string;
}
