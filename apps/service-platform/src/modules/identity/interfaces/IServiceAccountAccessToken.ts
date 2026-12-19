/**
 * The answer to the client credentials grant of a service account: an
 * opaque access token for one receiver, without a refresh token.
 */
export interface IServiceAccountAccessToken {
  /** The opaque access token (`fcat_…`). */
  readonly access_token: string;
  /** Always `Bearer`. */
  readonly token_type: "Bearer";
  /** Lifetime in seconds. */
  readonly expires_in: number;
}
