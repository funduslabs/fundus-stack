import type { ILogger } from "@fundusstack/core";
import type { IBuildInfo } from "./IBuildInfo.ts";
import type { IPrometheusConfig } from "./IPrometheusConfig.ts";
import type { ITelemetryConfig } from "./ITelemetryConfig.ts";

/**
 * What {@link createTelemetry} needs from the service.
 */
export interface ICreateTelemetryArgs {
  /** The validated `telemetry` settings of the service; without `prometheus` (tests) no endpoint is opened. */
  readonly config: Omit<ITelemetryConfig, "prometheus"> & { readonly prometheus?: IPrometheusConfig };
  /** Name and version of the service: `service.name` and `service.version` of every span and metric. */
  readonly build: Pick<IBuildInfo, "name" | "version">;
  /** The service logger, for a Prometheus endpoint that cannot listen. */
  readonly logger: ILogger;
}
