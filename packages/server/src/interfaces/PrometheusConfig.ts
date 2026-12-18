import type { TelemetryConfig } from "./TelemetryConfig.ts";

/**
 * The Prometheus endpoint settings of {@link TelemetryConfig}.
 */
export type PrometheusConfig = NonNullable<TelemetryConfig["prometheus"]>;
