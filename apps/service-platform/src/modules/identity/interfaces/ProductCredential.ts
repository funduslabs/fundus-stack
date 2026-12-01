/**
 * The credential of a product principal: a JWT from the client
 * credentials grant (`aud: platform`, `sub: product:<slug>`).
 */
export interface ProductCredential {
  /** Kind of credential. */
  readonly type: "productCredential";
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
