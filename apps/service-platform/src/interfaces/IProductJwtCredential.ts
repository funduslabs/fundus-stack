/**
 * The credential of a request a service makes for a user or service account:
 * the JWT it got by token exchange while it handles that caller's request
 * (policy § 9.7 (1)) or by jwt-bearer for a user outside a request
 * (§ 9.7 (2)), with the service in `act`. The principal is the caller.
 */
export interface IProductJwtCredential {
  /** Kind of credential. */
  readonly type: "productJwt";
  /** Slug of the service in `act`. */
  readonly product: string;
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
