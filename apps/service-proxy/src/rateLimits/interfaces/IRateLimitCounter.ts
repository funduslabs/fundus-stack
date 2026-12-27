import type { IRateLimitCount } from "./IRateLimitCount.ts";

/** Where the proxy counts requests for its rate limits. */
export interface IRateLimitCounter {
  /** Counts one request of a key in fixed windows of `windowMs`; `undefined` when it cannot be counted. */
  readonly count: (input: {
    readonly key: string;
    readonly windowMs: number;
    readonly now: number;
  }) => Promise<IRateLimitCount | undefined>;
  /** Ends the connection to Valkey, if any. */
  readonly close: () => void;
}
