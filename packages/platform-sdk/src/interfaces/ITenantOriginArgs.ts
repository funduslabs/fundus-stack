/** Input of `tenantOrigin`. */
export interface ITenantOriginArgs {
  /** The platform's base URL, whose scheme, host and port the tenant must share. */
  readonly platformUrl: string;
  /** The URL of the domain the demos are below, when the installation has one. */
  readonly demoPlatformUrl?: string;
  /** The `iss` claim of the credential, the URL of the tenant. */
  readonly issuer: string;
}
