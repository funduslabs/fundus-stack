import type { IExportedSpan } from "./IExportedSpan.ts";
import type { IOtlpAttribute } from "./IOtlpAttribute.ts";

/** Data points of one metric, as far as the collector's output is read. */
interface IDataPoints {
  /** The data points, each with its attributes; absent when the metric has none. */
  readonly dataPoints?: readonly { readonly attributes?: readonly IOtlpAttribute[] }[];
}

/**
 * One line of the OpenTelemetry Collector's file exporter: an OTLP/JSON
 * export of traces or of metrics, as far as tests read it.
 */
export interface IOtlpExport {
  /** Spans grouped by resource and instrumentation scope. */
  readonly resourceSpans?: readonly {
    readonly resource?: { readonly attributes?: readonly IOtlpAttribute[] };
    readonly scopeSpans?: readonly { readonly spans?: readonly IExportedSpan[] }[];
  }[];
  /** Metrics grouped by resource and instrumentation scope. */
  readonly resourceMetrics?: readonly {
    readonly resource?: { readonly attributes?: readonly IOtlpAttribute[] };
    readonly scopeMetrics?: readonly {
      readonly metrics?: readonly {
        readonly name: string;
        readonly histogram?: IDataPoints;
        readonly sum?: IDataPoints;
        readonly gauge?: IDataPoints;
      }[];
    }[];
  }[];
}
