/**
 * Tokens to issue from a grant.
 */
export interface IInsertTokensArgs {
  /** The grant. */
  readonly grantId: string;
  /** When. */
  readonly at: Date;
  /** Lifetime of the access token, ms. */
  readonly accessTokenMs: number;
  /** Lifetime of the refresh token, ms. */
  readonly refreshTokenMs: number;
}
