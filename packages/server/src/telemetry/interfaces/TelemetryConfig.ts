import type { z } from "zod";
import type { telemetryConfigSchema } from "../telemetryConfigSchema.ts";

/**
 * The validated `telemetry` settings of a service, durations in milliseconds.
 */
export type TelemetryConfig = z.output<typeof telemetryConfigSchema>;
