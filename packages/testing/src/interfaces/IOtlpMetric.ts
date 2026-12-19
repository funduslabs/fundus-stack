import type { IOtlpAttribute } from "./IOtlpAttribute.ts";

/** Data points of one metric, as far as the collector's output is read. */
interface IDataPoints {
  /** The data points, each with its attributes; absent when the metric has none. */
  readonly dataPoints?: readonly { readonly attributes?: readonly IOtlpAttribute[] }[];
}

/** One metric of an OTLP/JSON export of the collector, as far as tests read it. */
export interface IOtlpMetric {
  /** The metric's name. */
  readonly name: string;
  /** Its points when it is a histogram. */
  readonly histogram?: IDataPoints;
  /** Its points when it is a sum. */
  readonly sum?: IDataPoints;
  /** Its points when it is a gauge. */
  readonly gauge?: IDataPoints;
}
