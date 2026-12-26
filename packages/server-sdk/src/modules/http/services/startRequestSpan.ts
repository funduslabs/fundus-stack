import { ROOT_CONTEXT, SpanKind, trace } from "@opentelemetry/api";
import { parseTraceparent } from "./parseTraceparent.ts";
import type { IRequestSpan } from "../interfaces/IRequestSpan.ts";
import type { ITelemetry } from "../interfaces/ITelemetry.ts";
import { normalizeMethod } from "./normalizeMethod.ts";
import { remoteSpanContextOf } from "./remoteSpanContextOf.ts";
import { socketPortOf } from "./socketPortOf.ts";
import { traceContextOf } from "./traceContextOf.ts";

/**
 * Starts the server span of a request as a child of the caller's W3C
 * `traceparent` (the platform proxy's span), or as the root of a new
 * trace. Its ids become the request's trace context, so logs, the
 * `traceresponse` header and exported spans name the same trace.
 *
 * @param telemetry - The tracer of the service.
 * @param request - The incoming request, whose `traceparent` is the parent.
 * @returns The started span and the trace context of the request.
 */
export function startRequestSpan(telemetry: ITelemetry, request: Request): IRequestSpan {
  const startedAt = performance.now();
  const parent = parseTraceparent(request.headers.get("traceparent"));
  const parentContext =
    parent === undefined ? ROOT_CONTEXT : trace.setSpanContext(ROOT_CONTEXT, remoteSpanContextOf(parent));
  const method = normalizeMethod(request.method);
  // A service with more than one server (the gateway's way out) tells their requests apart by it.
  const serverPort = socketPortOf(request);
  // No `url.path`: paths carry caller-controlled values (ids, product
  // paths behind the proxy) that must not leave the process. The
  // operation id names the span instead.
  const span = telemetry.tracer.startSpan(
    method,
    {
      kind: SpanKind.SERVER,
      attributes: {
        "http.request.method": method,
        "url.scheme": new URL(request.url).protocol.slice(0, -1),
        ...(serverPort === undefined ? {} : { "server.port": serverPort }),
      },
    },
    parentContext,
  );
  return { span, method, serverPort, startedAt, trace: traceContextOf(span, parent) };
}
