import type { Logger } from "@fundusstack/core";
import type { BuildInfo } from "../../interfaces/BuildInfo.ts";
import type { TelemetryConfig } from "./TelemetryConfig.ts";

/**
 * What {@link createTelemetry} needs from the service.
 */
export interface TelemetryInput {
  /** The validated `telemetry` settings of the service. */
  readonly config: TelemetryConfig;
  /** Name and version of the service: `service.name` and `service.version` of every span and metric. */
  readonly build: Pick<BuildInfo, "name" | "version">;
  /** The service logger, for a Prometheus endpoint that cannot listen. */
  readonly logger: Logger;
}
