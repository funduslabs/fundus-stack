/**
 * The secret of a pre-registered client, for `encryptClientSecret`.
 */
export interface IEncryptClientSecretArgs {
  /** The tenant the client is used for; the secret is bound to it. */
  readonly tenantId: string;
  /** Issuer the client is registered at. */
  readonly issuer: string;
  /** The client id at the authorization server. */
  readonly clientId: string;
  /** The plain client secret. */
  readonly clientSecret: string;
}
