import type { StartedTestContainer } from "testcontainers";
import type { IExportedMetricPoint } from "./IExportedMetricPoint.ts";
import type { IExportedSpan } from "./IExportedSpan.ts";

/**
 * The OpenTelemetry Collector of a test run (policy 06 § 6.3 (9)): the OTLP
 * receiver a service exports its traces and metrics to.
 */
export interface IOtelCollector {
  /** The container, stopped at the end of the run. */
  readonly container: StartedTestContainer;
  /** Base URL of the OTLP/HTTP receiver on the host; the service appends `/v1/traces` and `/v1/metrics`. */
  readonly url: string;
  /** The same receiver on the run's network, when the collector was started on one. */
  readonly networkUrl?: string;
  /** The spans received since the last `clear`, oldest first. */
  readonly spans: () => readonly IExportedSpan[];
  /** The metric data points received since the last `clear`, oldest first. */
  readonly metricPoints: () => readonly IExportedMetricPoint[];
  /** Forgets what was received (before each scenario). */
  readonly clear: () => void;
}
