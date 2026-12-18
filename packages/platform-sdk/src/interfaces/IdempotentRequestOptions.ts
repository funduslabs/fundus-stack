import type { IRequestSettings } from "@fundusstack/api-client";

/** Options of a request that creates something. */
export interface IdempotentRequestOptions extends IRequestSettings {
  /** `Idempotency-Key`: the same key repeats the first answer instead of creating it again. */
  readonly idempotencyKey?: string;
}
