/**
 * The tokens an identity provider issued for an authorization code.
 */
export interface IProviderTokens {
  /** The ID token, not yet verified. */
  readonly idToken: string;
  /** The access token, if the provider issued one; only its `at_hash` is checked. */
  readonly accessToken?: string;
}
