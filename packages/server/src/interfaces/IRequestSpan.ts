import type { Span } from "@opentelemetry/api";
import type { ITraceContext } from "./ITraceContext.ts";

/**
 * The server span of one request and what is measured from its start.
 */
export interface IRequestSpan {
  /** The span; named after the operation and ended when the response is known. */
  readonly span: Span;
  /** The span's ids as the request's trace context (logs, `traceresponse`, outgoing `traceparent`). */
  readonly trace: ITraceContext;
  /** `http.request.method`, normalised: one of the known methods or `_OTHER`. */
  readonly method: string;
  /** `server.port`: the local port the request arrived on, `undefined` when no server received it. */
  readonly serverPort: number | undefined;
  /** `performance.now()` at the start of the request. */
  readonly startedAt: number;
}
