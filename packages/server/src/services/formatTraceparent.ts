import type { ITraceContext } from "../interfaces/ITraceContext.ts";

/**
 * Writes the `traceparent` header for calls this request makes to other
 * systems, with the request's span as parent.
 *
 * @param trace - The trace context of the request.
 * @returns The header value in the W3C format, version `00`.
 */
export function formatTraceparent(trace: ITraceContext): string {
  return `00-${trace.traceId}-${trace.spanId}-${trace.flags}`;
}
