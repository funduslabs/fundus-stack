import type { OAuthErrorFormat } from "./OAuthErrorFormat.ts";

/**
 * Settings of the HTTP layer, read from the service's configuration.
 */
export interface ServerSettings {
  /** Validate every handler result against the documented response (on in tests, off in production). */
  readonly validateResponses: boolean;
  /** Addresses, or networks in CIDR notation, of reverse proxies whose `X-Forwarded-For` is trusted for the client address. */
  readonly trustedProxies: readonly string[];
  /** The OAuth error codes, when the service has OAuth endpoints. */
  readonly oauthErrors?: OAuthErrorFormat;
}
