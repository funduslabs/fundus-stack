/**
 * A client secret of an identity provider to encrypt.
 */
export interface IEncryptClientSecretArgs {
  /** The tenant of the provider, whose data key encrypts the secret. */
  readonly tenantId: string;
  /** Id of the identity provider. */
  readonly identityProviderId: string;
  /** The plain client secret. */
  readonly clientSecret: string;
}
