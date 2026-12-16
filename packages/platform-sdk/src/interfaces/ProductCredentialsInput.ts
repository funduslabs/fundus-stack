import type { FetchFunction } from "@fundusstack/api-client";

/**
 * How a product gets its credentials (`createProductCredentials`).
 *
 * @deprecated Use `ServiceCredentialsInput` with `createServiceCredentials`.
 */
export interface ProductCredentialsInput {
  /**
   * The platform's base URL (`https://example.com`), where the token
   * endpoint names the tenant in `resource`. Tenant API calls are only
   * sent to this host or one of its subdomains.
   */
  readonly platformUrl: string;
  /** The product slug, the `client_id` of the grant (`mcp-gateway`). */
  readonly productSlug: string;
  /**
   * The product's client secret, referenced in `fundus.config.yaml`
   * (`${env:…}` or `${file:…}`) and resolved by `@fundusstack/config`.
   */
  readonly clientSecret: string;
  /**
   * Milliseconds before expiry at which a cached credential is renewed;
   * default 10 000, at most half of the credential's lifetime.
   */
  readonly renewBeforeExpiry?: number;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
}
