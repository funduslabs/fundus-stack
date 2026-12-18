/**
 * The HTTP server of the Prometheus endpoint.
 */
export interface IMetricsServer {
  /** URL of `GET /metrics` once the server listens; `undefined` when it could not. */
  readonly url: Promise<string | undefined>;
  /** Stops the server. */
  readonly close: () => Promise<void>;
}
