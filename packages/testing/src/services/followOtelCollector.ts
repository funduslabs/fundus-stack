import type { IExportedMetricPoint } from "../interfaces/IExportedMetricPoint.ts";
import type { IExportedSpan } from "../interfaces/IExportedSpan.ts";
import type { IOtelRecords } from "../interfaces/IOtelRecords.ts";
import { followContainerLines } from "./followContainerLines.ts";
import { otlpRecordsOf } from "./otlpRecordsOf.ts";

/**
 * Reads what one receiver of a running OpenTelemetry Collector
 * (`startOtelCollector` with `receivers`) receives from now on, from the
 * collector's log, also in another process than the one that started it:
 * each worker of a run that shares the collector reads its own.
 *
 * @param args - The id of the collector's container and the port of the receiver whose records to keep.
 * @returns The records, and a function that stops reading.
 */
export async function followOtelCollector(args: {
  readonly containerId: string;
  readonly receiver: number;
}): Promise<IOtelRecords & { readonly stop: () => void }> {
  let spans: IExportedSpan[] = [];
  let metricPoints: IExportedMetricPoint[] = [];
  const stop = await followContainerLines({
    containerId: args.containerId,
    onLine: (line) => {
      const records = otlpRecordsOf(line.trim(), args.receiver);
      spans.push(...records.spans);
      metricPoints.push(...records.metricPoints);
    },
  });
  return {
    spans: () => spans,
    metricPoints: () => metricPoints,
    clear: () => {
      spans = [];
      metricPoints = [];
    },
    stop,
  };
}
