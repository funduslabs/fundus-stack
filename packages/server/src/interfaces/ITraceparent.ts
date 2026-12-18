/**
 * The parts of a valid W3C `traceparent` header of a caller.
 */
export interface ITraceparent {
  /** 32 hex characters, never all zero. */
  readonly traceId: string;
  /** The caller's span: 16 hex characters, never all zero. */
  readonly parentSpanId: string;
  /** Trace flags as 2 hex characters, e.g. `01` for sampled. */
  readonly flags: string;
}
