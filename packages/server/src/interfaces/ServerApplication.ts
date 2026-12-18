import type { ILogger } from "@fundusstack/core";
import type { BuildInfo } from "./BuildInfo.ts";
import type { IdempotencyStore } from "./IdempotencyStore.ts";
import type { ReadinessCheck } from "./ReadinessCheck.ts";
import type { ServerSettings } from "./ServerSettings.ts";
import type { Telemetry } from "./Telemetry.ts";

/**
 * What the HTTP layer needs from the application context a service creates
 * once at start. A service's own context extends it.
 */
export interface ServerApplication {
  /** The service logger; requests use a child with their ids. */
  readonly logger: ILogger;
  /** Name and version reported by `GET /api/<slug>/v<N>/version`. */
  readonly build: BuildInfo;
  /** Checks that `GET /api/<slug>/v<N>/health/ready` runs; all must pass. */
  readonly readinessChecks: readonly ReadinessCheck[];
  /** Stored responses of requests with an `Idempotency-Key`. */
  readonly idempotencyStore: IdempotencyStore;
  /** Settings of the HTTP layer. */
  readonly server: ServerSettings;
  /** Traces and metrics of every request (`createTelemetry`); without it requests are neither traced nor measured. */
  readonly telemetry?: Telemetry;
}
