import type { TelemetryConfig } from "./TelemetryConfig.ts";

/**
 * The OTLP export settings of {@link TelemetryConfig}.
 */
export type OtlpConfig = NonNullable<TelemetryConfig["otlp"]>;
