import { createServer } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { ExportedMetricPoint } from "./interfaces/ExportedMetricPoint.ts";
import type { ExportedSpan } from "./interfaces/ExportedSpan.ts";
import type { MetricExport } from "./interfaces/MetricExport.ts";
import type { OtlpCollector } from "./interfaces/OtlpCollector.ts";
import type { TraceExport } from "./interfaces/TraceExport.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/**
 * Starts the stub OTLP collector: an HTTP server on 127.0.0.1 that accepts
 * OTLP/HTTP JSON exports and keeps the spans of `/v1/traces` and the
 * metric data points of `/v1/metrics`.
 */
export async function startOtlpCollector(): Promise<OtlpCollector> {
  let spans: ExportedSpan[] = [];
  let metricPoints: ExportedMetricPoint[] = [];
  const server = createServer(async (request, response) => {
    const received = await readIncomingRequest(request);
    if (received.path === "/v1/traces") {
      const body = JSON.parse(received.body ?? "{}") as TraceExport;
      spans.push(
        ...(body.resourceSpans ?? []).flatMap((resource) =>
          (resource.scopeSpans ?? []).flatMap((scope) => scope.spans ?? []),
        ),
      );
    }
    if (received.path === "/v1/metrics") {
      const body = JSON.parse(received.body ?? "{}") as MetricExport;
      metricPoints.push(
        ...(body.resourceMetrics ?? []).flatMap((resource) =>
          (resource.scopeMetrics ?? []).flatMap((scope) =>
            (scope.metrics ?? []).flatMap((metric) =>
              [
                ...(metric.histogram?.dataPoints ?? []),
                ...(metric.sum?.dataPoints ?? []),
                ...(metric.gauge?.dataPoints ?? []),
              ].map((point) => ({ name: metric.name, attributes: point.attributes ?? [] })),
            ),
          ),
        ),
      );
    }
    response.writeHead(200, { "content-type": "application/json" }).end("{}");
  });
  const url = await listen(server);
  return {
    url,
    spans: () => spans,
    metricPoints: () => metricPoints,
    clear: () => {
      spans = [];
      metricPoints = [];
    },
    stop: () => closeServer(server),
  };
}
