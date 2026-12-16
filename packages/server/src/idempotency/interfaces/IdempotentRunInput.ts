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
  /** `conflict`: keep no response, answer a retry with `409` (see `IdempotencyRouteMiddlewareInput`). */
  readonly replay?: "response" | "conflict";
  /** Answers the request when it is not a retry: its response, or an error it returns. */
  readonly run: () => Promise<Response | Error>;
}
