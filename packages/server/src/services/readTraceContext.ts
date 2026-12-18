import { randomBytes } from "node:crypto";
import type { ITraceContext } from "../interfaces/ITraceContext.ts";
import { parseTraceparent } from "./parseTraceparent.ts";

/**
 * Continues the caller's trace from a valid W3C `traceparent` header, or
 * starts a new one. The request always gets its own span id. Used when the
 * service has no telemetry; with telemetry the request span sets the ids.
 */
export function readTraceContext(traceparent: string | null): ITraceContext {
  const spanId = randomBytes(8).toString("hex");
  const parent = parseTraceparent(traceparent);
  if (parent !== undefined) {
    return { traceId: parent.traceId, spanId, parentSpanId: parent.parentSpanId, flags: parent.flags };
  }
  return { traceId: randomBytes(16).toString("hex"), spanId, flags: "01" };
}
