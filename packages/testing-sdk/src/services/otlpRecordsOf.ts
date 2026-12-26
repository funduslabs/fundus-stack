import type { IExportedMetricPoint } from "../interfaces/IExportedMetricPoint.ts";
import type { IExportedSpan } from "../interfaces/IExportedSpan.ts";
import type { IOtlpAttribute } from "../interfaces/IOtlpAttribute.ts";
import type { IOtlpExport } from "../interfaces/IOtlpExport.ts";
import type { IOtlpMetric } from "../interfaces/IOtlpMetric.ts";

/** The resource attribute the collector adds to every export: the receiver it arrived at. */
const RECEIVER_ATTRIBUTE = "fundus.test.receiver";

/**
 * The spans and metric points of one line of the collector's file
 * exporter, of every receiver, or of one when `receiver` is given; nothing
 * for a line that is no export.
 *
 * @param line - One line of the collector's log, trimmed.
 * @param receiver - The port of the receiver whose records to keep; all receivers without it.
 * @returns The spans and metric points of the line, empty arrays when it holds none.
 */
export function otlpRecordsOf(
  line: string,
  receiver?: number,
): { readonly spans: IExportedSpan[]; readonly metricPoints: IExportedMetricPoint[] } {
  if (!line.startsWith('{"resource')) return { spans: [], metricPoints: [] };
  // The collector's own output, read as far as the tests need it and not checked further.
  const exported: IOtlpExport = JSON.parse(line);
  const isOfReceiver = (attributes: readonly IOtlpAttribute[] | undefined): boolean =>
    receiver === undefined ||
    (attributes ?? []).some(
      (attribute) =>
        attribute.key === RECEIVER_ATTRIBUTE && attribute.value["stringValue"] === String(receiver),
    );
  return {
    spans: (exported.resourceSpans ?? [])
      .filter((resource) => isOfReceiver(resource.resource?.attributes))
      .flatMap((resource) => (resource.scopeSpans ?? []).flatMap((scope) => scope.spans ?? [])),
    metricPoints: (exported.resourceMetrics ?? [])
      .filter((resource) => isOfReceiver(resource.resource?.attributes))
      .flatMap((resource) => (resource.scopeMetrics ?? []).flatMap((scope) => scope.metrics ?? []))
      .flatMap(metricPointsOf),
  };
}

/** The points of one metric, of a histogram, a sum or a gauge, each with the metric's name. */
function metricPointsOf(metric: IOtlpMetric): IExportedMetricPoint[] {
  return [
    ...(metric.histogram?.dataPoints ?? []),
    ...(metric.sum?.dataPoints ?? []),
    ...(metric.gauge?.dataPoints ?? []),
  ].map((point) => ({ name: metric.name, attributes: point.attributes ?? [] }));
}
