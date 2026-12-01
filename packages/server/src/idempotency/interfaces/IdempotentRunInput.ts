import type { IdempotencyStore } from "../../interfaces/IdempotencyStore.ts";

/**
 * What {@link runIdempotently} needs for one request with an
 * `Idempotency-Key`.
 */
export interface IdempotentRunInput {
  /** Where the responses are kept. */
  readonly store: IdempotencyStore;
  /** The full key of the record: scope, operation and the header's value. */
  readonly storeKey: string;
  /** Hash of the request (`fingerprintRequest`). */
  readonly fingerprint: string;
  /** How long a stored response is kept, in milliseconds. */
  readonly retentionMs: number;
  /** Answers the request when it is not a retry. */
  readonly run: () => Promise<Response>;
}
