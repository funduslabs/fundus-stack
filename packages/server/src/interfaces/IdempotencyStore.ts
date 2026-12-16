import type { IResult } from "@fundusstack/core";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import type { IdempotencyRecord } from "./IdempotencyRecord.ts";

/**
 * Where responses of requests with an `Idempotency-Key` are kept. Every
 * replica of a service must share it (e.g. in Valkey), so that `claim` is
 * atomic across them; `createMemoryIdempotencyStore` serves one process.
 */
export interface IdempotencyStore {
  /**
   * Stores the record of a key unless a live one exists, atomically.
   * Returns the live record that was there, or `undefined` once the given
   * record is stored.
   */
  readonly claim: (
    key: string,
    record: IdempotencyRecord,
  ) => Promise<IResult<IdempotencyRecord | undefined, RequestError>>;
  /** Stores or replaces the record of a key. */
  readonly save: (key: string, record: IdempotencyRecord) => Promise<void>;
  /** Forgets a key, e.g. after the first request failed. */
  readonly remove: (key: string) => Promise<void>;
}
