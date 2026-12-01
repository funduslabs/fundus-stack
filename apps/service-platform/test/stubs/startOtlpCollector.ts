import { createServer } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { ExportedSpan } from "./interfaces/ExportedSpan.ts";
import type { OtlpCollector } from "./interfaces/OtlpCollector.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/** The parts of an OTLP/JSON trace export the collector reads. */
interface TraceExport {
  readonly resourceSpans?: readonly {
    readonly scopeSpans?: readonly { readonly spans?: readonly ExportedSpan[] }[];
  }[];
}

/**
 * Starts the stub OTLP collector: an HTTP server on 127.0.0.1 that accepts
 * OTLP/HTTP JSON exports, keeps the spans of `/v1/traces` and counts the
 * exports of `/v1/metrics`.
 */
export async function startOtlpCollector(): Promise<OtlpCollector> {
  let spans: ExportedSpan[] = [];
  let metricExports = 0;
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
    if (received.path === "/v1/metrics") metricExports += 1;
    response.writeHead(200, { "content-type": "application/json" }).end("{}");
  });
  const url = await listen(server);
  return {
    url,
    spans: () => spans,
    metricExports: () => metricExports,
    clear: () => {
      spans = [];
      metricExports = 0;
    },
    stop: () => closeServer(server),
  };
}
