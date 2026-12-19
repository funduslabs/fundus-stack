/**
 * A new access token and refresh token, in the clear (shown once).
 */
export interface IIssuedTokens {
  /** The access token, `foat_…`. */
  readonly accessToken: string;
  /** The refresh token, `fort_…`. */
  readonly refreshToken: string;
}
