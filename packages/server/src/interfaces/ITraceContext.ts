/**
 * W3C trace context of a request (`traceparent`).
 */
export interface ITraceContext {
  /** 32 hex characters; taken from `traceparent` or newly created. */
  readonly traceId: string;
  /** 16 hex characters; the span of this request in the service. */
  readonly spanId: string;
  /** The caller's span from `traceparent`, when there was one. */
  readonly parentSpanId?: string;
  /** Trace flags as 2 hex characters, e.g. `01` for sampled. */
  readonly flags: string;
}
