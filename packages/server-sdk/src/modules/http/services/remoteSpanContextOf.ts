import type { SpanContext } from "@opentelemetry/api";
import type { ITraceparent } from "../interfaces/ITraceparent.ts";

/**
 * The span context of a caller's or publisher's `traceparent`, as the
 * parent or link of a span this service starts.
 *
 * @param parent - The parsed `traceparent`.
 * @returns The span context, marked as remote.
 */
export function remoteSpanContextOf(parent: ITraceparent): SpanContext {
  return {
    traceId: parent.traceId,
    spanId: parent.parentSpanId,
    traceFlags: Number.parseInt(parent.flags, 16),
    isRemote: true,
  };
}
