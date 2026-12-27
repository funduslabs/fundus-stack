/** The Valkey keys of what the proxy cached about the certificate authorities of a tenant's addresses. */
export interface IAddressAuthorityKeys {
  /** The key of the cached answer for an origin. */
  readonly cacheOf: (origin: string) => string;
  /** Set while nothing cached for the tenant may be used. */
  readonly changed: string;
}
