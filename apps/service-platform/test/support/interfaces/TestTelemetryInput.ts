/**
 * Where the service under test sends its telemetry.
 */
export interface TestTelemetryInput {
  /** Port of the Prometheus endpoint on 127.0.0.1. */
  readonly prometheusPort: number;
  /** Base URL of the stub OTLP collector. */
  readonly otlpEndpoint: string;
}
