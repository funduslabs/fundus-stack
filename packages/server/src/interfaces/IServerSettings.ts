import type { IOAuthErrorFormat } from "./IOAuthErrorFormat.ts";

/**
 * Settings of the HTTP layer, read from the service's configuration.
 */
export interface IServerSettings {
  /** Validate every handler result against the documented response (on in tests, off in production). */
  readonly shouldValidateResponses: boolean;
  /** Addresses, or networks in CIDR notation, of reverse proxies whose `X-Forwarded-For` is trusted for the client address. */
  readonly trustedProxies: readonly string[];
  /** The OAuth error codes, when the service has OAuth endpoints. */
  readonly oauthErrors?: IOAuthErrorFormat;
}
