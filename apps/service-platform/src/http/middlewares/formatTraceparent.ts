import type { TraceContext } from "../../shared/interfaces/TraceContext.ts";

/**
 * Writes the `traceparent` header for calls this request makes to other
 * systems, with the request's span as parent.
 */
export function formatTraceparent(trace: TraceContext): string {
  return `00-${trace.traceId}-${trace.spanId}-${trace.flags}`;
}
