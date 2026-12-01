/**
 * Client authentication of a token request: the client id and secret,
 * from HTTP Basic or the body.
 */
export interface ProductClient {
  /** The client id, a product slug for product credentials. */
  readonly clientId: string;
  /** The secret. */
  readonly secret: string;
}
