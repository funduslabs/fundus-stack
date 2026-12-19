/**
 * A PKCE verifier and the challenge it must match (S256).
 */
export interface IPkceMatchesArgs {
  /** `code_verifier` of the token request. */
  readonly verifier: string;
  /** `code_challenge` of the authorization request. */
  readonly challenge: string;
}
