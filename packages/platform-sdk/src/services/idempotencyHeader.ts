import type { IdempotentRequestOptions } from "../interfaces/IdempotentRequestOptions.ts";

/** The `Idempotency-Key` header parameter of a request that creates something, when one is given. */
export function idempotencyHeader(options: IdempotentRequestOptions | undefined): {
  "Idempotency-Key"?: string;
} {
  return options?.idempotencyKey === undefined ? {} : { "Idempotency-Key": options.idempotencyKey };
}
