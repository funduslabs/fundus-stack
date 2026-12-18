/**
 * How long a relayed stream may wait for its next chunk.
 */
export interface IdleLimitInput {
  /** Milliseconds the source may stay silent before the stream fails with a `TimeoutError`. */
  readonly idleTimeoutMs: number;
}
