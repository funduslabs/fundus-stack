/**
 * The credential of a request authenticated with an OAuth access token
 * (`foat_…`) of a user's grant to an application.
 */
export interface OAuthAccessTokenCredential {
  /** Kind of credential. */
  readonly type: "oauthAccessToken";
  /** Id of the access token, `oat_…`. */
  readonly tokenId: string;
  /** The grant it was issued from. */
  readonly grantId: string;
  /** The application (`client_id`) the user authorized. */
  readonly applicationId: string;
  /** Slug of the product of the grant's `resource`; absent for sign-in only. */
  readonly product?: string;
  /** Identity claims of the grant (`openid`, `profile`, `email`). */
  readonly claims: readonly string[];
}
