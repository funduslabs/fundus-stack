/**
 * The credential of a request a service makes on behalf of its caller
 * (policy § 9.7 (1)): the JWT the proxy minted, forwarded with `aud` set to
 * the calling service, or the JWT the service got for it by token exchange,
 * with the service in `act`. The principal is the caller.
 */
export interface ProductJwtCredential {
  /** Kind of credential. */
  readonly type: "productJwt";
  /** Slug of the service that forwarded or exchanged it. */
  readonly product: string;
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
