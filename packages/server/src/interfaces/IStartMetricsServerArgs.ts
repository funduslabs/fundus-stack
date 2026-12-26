import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import type { IPrometheusConfig } from "./IPrometheusConfig.ts";

/**
 * What {@link startMetricsServer} needs.
 */
export interface IStartMetricsServerArgs {
  /** The metric reader that writes the Prometheus text format. */
  readonly exporter: PrometheusExporter;
  /** Port and address to listen on. */
  readonly config: IPrometheusConfig;
  /** The service logger, for a server that cannot listen. */
  readonly logger: ILogger;
}
