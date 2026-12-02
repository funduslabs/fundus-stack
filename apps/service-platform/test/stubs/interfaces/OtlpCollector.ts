import type { ExportedMetricPoint } from "./ExportedMetricPoint.ts";
import type { ExportedSpan } from "./ExportedSpan.ts";

/**
 * A stub OpenTelemetry collector: the OTLP/HTTP receiver the service
 * exports its traces and metrics to.
 */
export interface OtlpCollector {
  /** Base URL, e.g. `http://127.0.0.1:41236`; the service appends `/v1/traces` and `/v1/metrics`. */
  readonly url: string;
  /** The spans received since the last `clear`, oldest first. */
  readonly spans: () => readonly ExportedSpan[];
  /** The metric data points received since the last `clear`, oldest first. */
  readonly metricPoints: () => readonly ExportedMetricPoint[];
  /** Forgets what was received (before each scenario). */
  readonly clear: () => void;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
