import type { Span } from "@opentelemetry/api";
import type { TraceContext } from "../interfaces/TraceContext.ts";
import type { Traceparent } from "../interfaces/Traceparent.ts";

/**
 * The ids of a started span as a trace context: what logs name and what
 * calls from inside the span send as `traceparent`.
 */
export function traceContextOf(span: Span, parent: Traceparent | undefined): TraceContext {
  const spanContext = span.spanContext();
  return {
    traceId: spanContext.traceId,
    spanId: spanContext.spanId,
    flags: spanContext.traceFlags.toString(16).padStart(2, "0"),
    ...(parent === undefined ? {} : { parentSpanId: parent.parentSpanId }),
  };
}
