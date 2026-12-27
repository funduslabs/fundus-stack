import type { ITraceparent } from "../interfaces/ITraceparent.ts";

const TRACEPARENT_PATTERN = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;
const INVALID_TRACE_ID = "00000000000000000000000000000000";
const INVALID_SPAN_ID = "0000000000000000";

/**
 * Reads a W3C `traceparent` header (version `00`); `undefined` when it is
 * missing or not valid, so the request starts a new trace.
 *
 * @param header - The value of the `traceparent` header, or `null` when the request has none.
 * @returns The trace id, parent span id and flags, or `undefined` when the header is missing or invalid.
 */
export function parseTraceparent(header: string | null): ITraceparent | undefined {
  const [, traceId, parentSpanId, flags] = TRACEPARENT_PATTERN.exec(header?.trim() ?? "") ?? [];
  if (!traceId || !parentSpanId || !flags) return undefined;
  if (traceId === INVALID_TRACE_ID || parentSpanId === INVALID_SPAN_ID) return undefined;
  return { traceId, parentSpanId, flags };
}
