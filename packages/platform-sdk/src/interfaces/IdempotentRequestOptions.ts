import type { RequestOptions } from "@fundusstack/api-client";

/** Options of a request that creates something. */
export interface IdempotentRequestOptions extends RequestOptions {
  /** `Idempotency-Key`: the same key repeats the first answer instead of creating it again. */
  readonly idempotencyKey?: string;
}
