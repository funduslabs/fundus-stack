import type { IExportedMetricPoint } from "./IExportedMetricPoint.ts";
import type { IExportedSpan } from "./IExportedSpan.ts";

/**
 * What an OpenTelemetry Collector of the run received, as the test reads it.
 */
export interface IOtelRecords {
  /** The spans received since the last `clear`, oldest first. */
  readonly spans: () => readonly IExportedSpan[];
  /** The metric data points received since the last `clear`, oldest first. */
  readonly metricPoints: () => readonly IExportedMetricPoint[];
  /** Forgets what was received (before each scenario). */
  readonly clear: () => void;
}
