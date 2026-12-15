import type { Logger } from "@fundusstack/core";
import type { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import type { PrometheusConfig } from "./PrometheusConfig.ts";

/**
 * What {@link startMetricsServer} needs.
 */
export interface MetricsServerInput {
  /** The metric reader that writes the Prometheus text format. */
  readonly exporter: PrometheusExporter;
  /** Port and address to listen on. */
  readonly config: PrometheusConfig;
  /** Logger for a server that cannot listen. */
  readonly logger: Logger;
}
