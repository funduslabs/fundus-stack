import type { Span } from "@opentelemetry/api";
import type { ITraceContext } from "../interfaces/ITraceContext.ts";
import type { ITraceparent } from "../interfaces/ITraceparent.ts";

/**
 * The ids of a started span as a trace context: what logs name and what
 * calls from inside the span send as `traceparent`.
 *
 * @param span - The span that was started.
 * @param parent - The trace context the caller sent, if any, whose flags the new context keeps.
 * @returns The trace context with the trace id and span id of the span.
 */
export function traceContextOf(span: Span, parent: ITraceparent | undefined): ITraceContext {
  const spanContext = span.spanContext();
  return {
    traceId: spanContext.traceId,
    spanId: spanContext.spanId,
    flags: spanContext.traceFlags.toString(16).padStart(2, "0"),
    ...(parent === undefined ? {} : { parentSpanId: parent.parentSpanId }),
  };
}
