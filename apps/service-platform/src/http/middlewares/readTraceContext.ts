import { randomBytes } from "node:crypto";
import type { TraceContext } from "../../shared/interfaces/TraceContext.ts";

const TRACEPARENT_PATTERN = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;
const INVALID_TRACE_ID = "0".repeat(32);
const INVALID_SPAN_ID = "0".repeat(16);

/**
 * Continues the caller's trace from a valid W3C `traceparent` header, or
 * starts a new one. The request always gets its own span id.
 */
export function readTraceContext(traceparent: string | null): TraceContext {
  const spanId = randomBytes(8).toString("hex");
  const [, traceId, parentSpanId, flags] = TRACEPARENT_PATTERN.exec(traceparent?.trim() ?? "") ?? [];
  if (traceId && parentSpanId && flags && traceId !== INVALID_TRACE_ID && parentSpanId !== INVALID_SPAN_ID) {
    return { traceId, spanId, parentSpanId, flags };
  }
  return { traceId: randomBytes(16).toString("hex"), spanId, flags: "01" };
}
