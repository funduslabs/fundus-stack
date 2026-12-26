import type { IOtlpAttribute } from "./IOtlpAttribute.ts";

/**
 * One data point of a metric the OpenTelemetry Collector of the run received.
 */
export interface IExportedMetricPoint {
  /** The metric name, e.g. `http.server.request.duration`. */
  readonly name: string;
  /** The attributes of the data point. */
  readonly attributes: readonly IOtlpAttribute[];
}
