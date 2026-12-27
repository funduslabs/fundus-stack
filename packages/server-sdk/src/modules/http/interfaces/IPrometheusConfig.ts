import type { ITelemetryConfig } from "./ITelemetryConfig.ts";

/**
 * The Prometheus endpoint settings of {@link ITelemetryConfig}.
 */
export type IPrometheusConfig = NonNullable<ITelemetryConfig["prometheus"]>;
