/** Input of `signClientAssertion`. */
export interface ISignClientAssertionArgs {
  /** The slug of the service, `iss` of the assertion and its `sub` unless `subject` is given. */
  readonly serviceSlug: string;
  /** The `sub` of an assertion for a jwt-bearer grant: the id of the user. */
  readonly subject?: string;
  /** The `tenantId` of an assertion for a jwt-bearer grant: the user's tenant. */
  readonly tenantId?: string;
  /** The URL of the token endpoint, the `aud` of the assertion. */
  readonly tokenEndpoint: string;
  /** The signing key. */
  readonly privateKey: CryptoKey;
  /** The `kid` of the header, when given. */
  readonly keyId?: string;
}
