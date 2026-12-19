import type { IExportedMetricPoint } from "../interfaces/IExportedMetricPoint.ts";
import type { IExportedSpan } from "../interfaces/IExportedSpan.ts";
import type { IOtlpAttribute } from "../interfaces/IOtlpAttribute.ts";
import type { IOtlpExport } from "../interfaces/IOtlpExport.ts";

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
  const spans: IExportedSpan[] = [];
  const metricPoints: IExportedMetricPoint[] = [];
  if (!line.startsWith('{"resource')) return { spans, metricPoints };
  const exported = JSON.parse(line) as IOtlpExport;
  const isOfReceiver = (attributes: readonly IOtlpAttribute[] | undefined): boolean =>
    receiver === undefined ||
    (attributes ?? []).some(
      (attribute) =>
        attribute.key === RECEIVER_ATTRIBUTE && attribute.value["stringValue"] === String(receiver),
    );
  for (const resource of exported.resourceSpans ?? []) {
    if (!isOfReceiver(resource.resource?.attributes)) continue;
    for (const scope of resource.scopeSpans ?? []) spans.push(...(scope.spans ?? []));
  }
  for (const resource of exported.resourceMetrics ?? []) {
    if (!isOfReceiver(resource.resource?.attributes)) continue;
    for (const scope of resource.scopeMetrics ?? [])
      for (const metric of scope.metrics ?? [])
        for (const point of [
          ...(metric.histogram?.dataPoints ?? []),
          ...(metric.sum?.dataPoints ?? []),
          ...(metric.gauge?.dataPoints ?? []),
        ])
          metricPoints.push({ name: metric.name, attributes: point.attributes ?? [] });
  }
  return { spans, metricPoints };
}
