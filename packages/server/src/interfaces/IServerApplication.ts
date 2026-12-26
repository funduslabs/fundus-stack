import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IBuildInfo } from "./IBuildInfo.ts";
import type { IIdempotencyStore } from "./IIdempotencyStore.ts";
import type { IReadinessCheck } from "./IReadinessCheck.ts";
import type { IServerSettings } from "./IServerSettings.ts";
import type { ITelemetry } from "./ITelemetry.ts";

/**
 * What the HTTP layer needs from the application context a service creates
 * once at start. A service's own context extends it.
 */
export interface IServerApplication {
  /** The service logger; requests use a child with their ids. */
  readonly logger: ILogger;
  /** Name and version reported by `GET /api/<slug>/v<N>/version`. */
  readonly build: IBuildInfo;
  /** Checks that `GET /api/<slug>/v<N>/health/ready` runs; all must pass. */
  readonly readinessChecks: readonly IReadinessCheck[];
  /** Stored responses of requests with an `Idempotency-Key`. */
  readonly idempotencyStore: IIdempotencyStore;
  /** Settings of the HTTP layer. */
  readonly server: IServerSettings;
  /** Traces and metrics of every request (`createTelemetry`); without it requests are neither traced nor measured. */
  readonly telemetry?: ITelemetry;
}
