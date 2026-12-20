/**
 * The single sign-on whose `nonce` and PKCE verifier are derived.
 */
export interface ISsoProofsOfArgs {
  /** The value of the browser's interaction cookie. */
  readonly interactionSecret: string;
  /** The id of the sign-in. */
  readonly signInId: string;
}
