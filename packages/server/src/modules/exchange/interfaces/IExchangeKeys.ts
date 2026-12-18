/** The Valkey keys of one credential in the gateway's exchange. */
export interface IExchangeKeys {
  /** Hash of the cached JWTs of the credential, one field per kind, host and receiver. */
  readonly cache: string;
  /** Set while nothing cached for the credential may be used. */
  readonly revoked: string;
}
