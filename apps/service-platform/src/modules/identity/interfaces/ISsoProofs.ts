/**
 * What a single sign-on proves to the identity provider, derived from the
 * interaction secret and the sign-in (`ssoProofsOf`), never stored.
 */
export interface ISsoProofs {
  /** The `nonce` the ID token must carry. */
  readonly nonce: string;
  /** The PKCE verifier, 43 characters of base64url (RFC 7636 § 4.1). */
  readonly codeVerifier: string;
}
