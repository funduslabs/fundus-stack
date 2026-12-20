/**
 * A client secret of a service account of the fake platform.
 */
export interface IFakeCredential {
  /** The credential id. */
  readonly id: string;
  /** Unique among the account's credentials. */
  readonly name: string;
  /** The secret for `client_secret_basic`. */
  readonly secret: string;
  /** When it was created, RFC 3339. */
  readonly createdAt: string;
}
