/**
 * The credential of a request whose session cookie or opaque token
 * `service-gateway` exchanged for a platform JWT (policy § 9.5 (2)). It says
 * who calls and nothing about the session or token behind it.
 */
export interface IExchangedJwtCredential {
  /** Kind of credential. */
  readonly type: "exchangedJwt";
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
