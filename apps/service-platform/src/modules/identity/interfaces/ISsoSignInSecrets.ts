/**
 * The secrets of a single sign-on, each 256 random bits.
 */
export interface ISsoSignInSecrets {
  /** The `state`, of which only the hash is stored. */
  readonly state: string;
  /** The `nonce` the ID token must carry. */
  readonly nonce: string;
  /** The PKCE verifier. */
  readonly codeVerifier: string;
  /** The value of the interaction cookie, of which only the hash is stored. */
  readonly interactionSecret: string;
}
