/**
 * The credential of a service of the installation that calls for itself: a
 * JWT from the client credentials grant (`aud: platform`, `sub` the slug of
 * the service).
 */
export interface IServiceCredential {
  /** Kind of credential. */
  readonly type: "serviceCredential";
  /** The JWT's `jti`. */
  readonly tokenId: string;
}
