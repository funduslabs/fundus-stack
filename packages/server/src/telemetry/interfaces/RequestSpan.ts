import type { Span } from "@opentelemetry/api";
import type { TraceContext } from "../../interfaces/TraceContext.ts";

/**
 * The server span of one request and what is measured from its start.
 */
export interface RequestSpan {
  /** The span; named after the operation and ended when the response is known. */
  readonly span: Span;
  /** The span's ids as the request's trace context (logs, `traceresponse`, outgoing `traceparent`). */
  readonly trace: TraceContext;
  /** `http.request.method`, normalised: one of the known methods or `_OTHER`. */
  readonly method: string;
  /** `performance.now()` at the start of the request. */
  readonly startedAt: number;
}
