import { ROOT_CONTEXT, SpanKind, trace } from "@opentelemetry/api";
import { parseTraceparent } from "../requests/parseTraceparent.ts";
import type { RequestSpan } from "./interfaces/RequestSpan.ts";
import type { Telemetry } from "./interfaces/Telemetry.ts";
import { normalizeMethod } from "./normalizeMethod.ts";

/**
 * Starts the server span of a request as a child of the caller's W3C
 * `traceparent` (the platform proxy's span), or as the root of a new
 * trace. Its ids become the request's trace context, so logs, the
 * `traceresponse` header and exported spans name the same trace.
 */
export function startRequestSpan(telemetry: Telemetry, request: Request): RequestSpan {
  const startedAt = performance.now();
  const parent = parseTraceparent(request.headers.get("traceparent"));
  const parentContext =
    parent === undefined
      ? ROOT_CONTEXT
      : trace.setSpanContext(ROOT_CONTEXT, {
          traceId: parent.traceId,
          spanId: parent.parentSpanId,
          traceFlags: Number.parseInt(parent.flags, 16),
          isRemote: true,
        });
  const method = normalizeMethod(request.method);
  // No `url.path`: paths carry caller-controlled values (ids, product
  // paths behind the proxy) that must not leave the process. The
  // operation id names the span instead.
  const span = telemetry.tracer.startSpan(
    method,
    {
      kind: SpanKind.SERVER,
      attributes: { "http.request.method": method, "url.scheme": new URL(request.url).protocol.slice(0, -1) },
    },
    parentContext,
  );
  const spanContext = span.spanContext();
  return {
    span,
    method,
    startedAt,
    trace: {
      traceId: spanContext.traceId,
      spanId: spanContext.spanId,
      flags: spanContext.traceFlags.toString(16).padStart(2, "0"),
      ...(parent === undefined ? {} : { parentSpanId: parent.parentSpanId }),
    },
  };
}
