import type { IdempotencyRecord } from "./IdempotencyRecord.ts";

/**
 * Where responses of requests with an `Idempotency-Key` are kept. The
 * in-memory store is replaced by a database-backed one with the database.
 */
export interface IdempotencyStore {
  /** Returns the live record of a key, or `undefined`. */
  readonly find: (key: string) => Promise<IdempotencyRecord | undefined>;
  /** Stores or replaces the record of a key. */
  readonly save: (key: string, record: IdempotencyRecord) => Promise<void>;
  /** Forgets a key, e.g. after the first request failed. */
  readonly remove: (key: string) => Promise<void>;
}
