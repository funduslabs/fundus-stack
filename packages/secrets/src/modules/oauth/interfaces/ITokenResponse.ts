/**
 * A successful token response (RFC 6749 §5.1), checked.
 */
export interface ITokenResponse {
  /** The access token. */
  readonly access_token: string;
  /** Always `bearer`, any case. */
  readonly token_type: string;
  /** Lifetime of the access token in seconds. */
  readonly expires_in?: number | undefined;
  /** A new refresh token. */
  readonly refresh_token?: string | undefined;
  /** Granted scopes, space separated. */
  readonly scope?: string | undefined;
}
