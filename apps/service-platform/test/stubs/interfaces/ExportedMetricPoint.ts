import type { OtlpAttribute } from "./OtlpAttribute.ts";

/**
 * One data point of a metric the stub OTLP collector received.
 */
export interface ExportedMetricPoint {
  /** The metric name, e.g. `http.server.request.duration`. */
  readonly name: string;
  /** The attributes of the data point. */
  readonly attributes: readonly OtlpAttribute[];
}
