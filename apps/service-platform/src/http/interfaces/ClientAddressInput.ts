/**
 * What `readClientAddress` reads.
 */
export interface ClientAddressInput {
  /** The incoming request; the server adds the socket address as `ip`. */
  readonly request: Request;
  /** Addresses of trusted reverse proxies. */
  readonly trustedProxies: readonly string[];
}
