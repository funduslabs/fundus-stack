/** Input of `signClientAssertion`. */
export interface ClientAssertionInput {
  /** The slug of the service, `iss` and `sub` of the assertion. */
  readonly serviceSlug: string;
  /** The URL of the token endpoint, the `aud` of the assertion. */
  readonly tokenEndpoint: string;
  /** The signing key. */
  readonly privateKey: CryptoKey;
  /** The `kid` of the header, when given. */
  readonly keyId?: string;
}
