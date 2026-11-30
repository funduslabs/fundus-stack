/**
 * The credential of a request a product makes on behalf of its caller
 * (ADR G-0012 §5.1): the product JWT the proxy minted, forwarded with
 * `aud` set to the calling product. The principal is the caller.
 */
export interface ProductJwtCredential {
  /** Kind of credential. */
  readonly type: "productJwt";
  /** Slug of the product that forwarded it. */
  readonly product: string;
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
