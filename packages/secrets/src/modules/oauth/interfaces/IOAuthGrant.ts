/**
 * A person's tokens at a target, encrypted with the key ring and bound to
 * the owner, the client and the connection row. Plain data the product
 * stores; `accessTokenOf` gives the access token for a call.
 */
export interface IOAuthGrant {
  /** Issuer that issued the tokens. */
  readonly issuer: string;
  /** Client the tokens were issued to. */
  readonly clientId: string;
  /** The access token, encrypted. */
  readonly accessToken: string;
  /** The refresh token, encrypted; absent when the target issued none. */
  readonly refreshToken?: string;
  /** When the access token expires; absent when the target did not say. */
  readonly expiresAt?: Date;
  /** Scopes granted, when the target said. */
  readonly scopes?: readonly string[];
}
