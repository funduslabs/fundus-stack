import type { OtlpAttribute } from "./OtlpAttribute.ts";

/** Data points of one metric, as far as the stub collector reads them. */
type DataPoints = { readonly dataPoints?: readonly { readonly attributes?: readonly OtlpAttribute[] }[] };

/**
 * A metric of an OTLP/JSON export with the data points of its type.
 */
export interface ExportedMetric {
  /** The metric name, e.g. `http.server.request.duration`. */
  readonly name: string;
  /** Data points of a histogram. */
  readonly histogram?: DataPoints;
  /** Data points of a counter or up-down counter. */
  readonly sum?: DataPoints;
  /** Data points of a gauge. */
  readonly gauge?: DataPoints;
}
