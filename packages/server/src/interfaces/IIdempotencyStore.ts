import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "./IRequestError.ts";
import type { IIdempotencyRecord } from "./IIdempotencyRecord.ts";

/**
 * Where responses of requests with an `Idempotency-Key` are kept. Every
 * replica of a service must share it (e.g. in Valkey), so that `claim` is
 * atomic across them; `createMemoryIdempotencyStore` serves one process.
 */
export interface IIdempotencyStore {
  /**
   * Stores the record of a key unless a live one exists, atomically.
   * Returns the live record that was there, or `undefined` once the given
   * record is stored.
   */
  readonly claim: (
    key: string,
    record: IIdempotencyRecord,
  ) => Promise<IResult<IIdempotencyRecord | undefined, IRequestError>>;
  /** Stores or replaces the record of a key. */
  readonly save: (key: string, record: IIdempotencyRecord) => Promise<void>;
  /** Forgets a key, e.g. after the first request failed. */
  readonly remove: (key: string) => Promise<void>;
}
