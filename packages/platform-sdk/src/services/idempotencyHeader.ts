import type { IRedeliverArgs } from "../interfaces/IRedeliverArgs.ts";

/** The `Idempotency-Key` header parameter of a request that creates something, when one is given. */
export function idempotencyHeader(options: IRedeliverArgs | undefined): {
  "Idempotency-Key"?: string;
} {
  return options?.idempotencyKey === undefined ? {} : { "Idempotency-Key": options.idempotencyKey };
}
