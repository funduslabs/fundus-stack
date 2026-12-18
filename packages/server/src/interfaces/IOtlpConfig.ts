import type { ITelemetryConfig } from "./ITelemetryConfig.ts";

/**
 * The OTLP export settings of {@link ITelemetryConfig}.
 */
export type IOtlpConfig = NonNullable<ITelemetryConfig["otlp"]>;
