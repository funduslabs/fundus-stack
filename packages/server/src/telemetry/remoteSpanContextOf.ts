import type { SpanContext } from "@opentelemetry/api";
import type { Traceparent } from "../interfaces/Traceparent.ts";

/**
 * The span context of a caller's or publisher's `traceparent`, as the
 * parent or link of a span this service starts.
 */
export function remoteSpanContextOf(parent: Traceparent): SpanContext {
  return {
    traceId: parent.traceId,
    spanId: parent.parentSpanId,
    traceFlags: Number.parseInt(parent.flags, 16),
    isRemote: true,
  };
}
