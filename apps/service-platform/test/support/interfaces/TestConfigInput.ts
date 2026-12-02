import type { MailpitEndpoint, PostgresEndpoint, SpiceDbEndpoint, ValkeyEndpoint } from "@funduslabs/testing";
import type { TestTelemetryInput } from "./TestTelemetryInput.ts";

/**
 * What the test `fundus.config.yaml` points the service to.
 */
export interface TestConfigInput {
  /** The PostgreSQL of the run. */
  readonly postgres: PostgresEndpoint;
  /** The Mailpit of the run, the service's SMTP server. */
  readonly mailpit: MailpitEndpoint;
  /** The SpiceDB of the run. */
  readonly spiceDb: SpiceDbEndpoint;
  /** The Valkey of the run, for realtime fan-out. */
  readonly valkey: ValkeyEndpoint;
  /** The stub product, the origin of the test products. */
  readonly stubProduct: { readonly url: string };
  /** Database of the service; the run's `platform` database when absent. */
  readonly database?: string;
  /** The Prometheus port and the OTLP collector; no telemetry when absent (replicas). */
  readonly telemetry?: TestTelemetryInput;
}
