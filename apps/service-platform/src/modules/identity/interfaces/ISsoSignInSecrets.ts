/**
 * The random secrets of a single sign-on, 256 bits each. Its `nonce` and
 * PKCE verifier are derived from them (`ssoProofsOf`).
 */
export interface ISsoSignInSecrets {
  /** The `state`, of which only the hash is stored. */
  readonly state: string;
  /** The value of the interaction cookie, of which only the hash is stored. */
  readonly interactionSecret: string;
}
