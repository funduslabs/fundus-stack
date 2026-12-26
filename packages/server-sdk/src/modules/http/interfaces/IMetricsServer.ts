/**
 * The HTTP server of the Prometheus endpoint.
 */
export interface IMetricsServer {
  /** URL of `GET /metrics` once the server listens. */
  readonly url: Promise<string>;
  /** Stops the server. */
  readonly close: () => Promise<void>;
}
