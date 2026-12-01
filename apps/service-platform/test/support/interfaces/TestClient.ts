/**
 * A browser-like client of a scenario: its own client address (sent as
 * `X-Forwarded-For`, which the test service trusts from 127.0.0.1) and its
 * cookies per host. Every client is counted by the rate limits on its own.
 */
export interface TestClient {
  /** The address the service sees, e.g. `10.12.34.56`. */
  readonly clientAddress: string;
  /** Cookies by host, then by name. */
  readonly cookies: Map<string, Map<string, string>>;
}
