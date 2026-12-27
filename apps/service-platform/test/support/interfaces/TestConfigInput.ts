import type {
  IPostgresEndpoint,
  ISpiceDbEndpoint,
  IValkeyEndpoint,
} from "@fundusstack/testing-sdk/environment";
import type { TestTelemetryInput } from "./TestTelemetryInput.ts";

/**
 * What the test `fundus.config.yaml` points the service to.
 */
export interface TestConfigInput {
  /** The PostgreSQL of the run. */
  readonly postgres: IPostgresEndpoint;
  /** The mail service the platform hands its mails to (`platform.mail.service.url`). */
  readonly mailService: { readonly url: string };
  /** The SpiceDB of the run. */
  readonly spiceDb: ISpiceDbEndpoint;
  /** The Valkey of the run, for realtime fan-out. */
  readonly valkey: IValkeyEndpoint;
  /** The stub product, the origin of the test products. */
  readonly stubProduct: { readonly url: string };
  /** The way out of the gateway (`platform.wayOut.url`). */
  readonly wayOutUrl: string;
  /** The networks whose gateways and proxies the service trusts (`http.trustedProxies`). */
  readonly trustedNetworks: readonly string[];
  /** Port of the service under test: tenant addresses and the operator address carry it, as `localhost:3000` does. */
  readonly servicePort: number;
  /** `no-operators`: no operator is configured; `no-address`: operators, but no operator address. All configured when absent. */
  readonly operatorSetup?: "no-operators" | "no-address";
  /** Database of the service; the run's `platform` database when absent. */
  readonly database?: string;
  /** The Prometheus port and the OTLP collector; no telemetry when absent (replicas). */
  readonly telemetry?: TestTelemetryInput;
}
