import type { ExportedMetric } from "./ExportedMetric.ts";

/**
 * The parts of an OTLP/JSON metric export the stub collector reads.
 */
export interface MetricExport {
  /** Metrics grouped by resource and instrumentation scope. */
  readonly resourceMetrics?: readonly {
    readonly scopeMetrics?: readonly { readonly metrics?: readonly ExportedMetric[] }[];
  }[];
}
