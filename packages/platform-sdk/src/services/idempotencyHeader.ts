import type { IRedeliverArgs } from "../interfaces/IRedeliverArgs.ts";

/**
 * The `Idempotency-Key` header parameter of a request that creates something, when one is given.
 *
 * @param options - The options of the call, which may carry an idempotency key.
 * @returns An object with the header, or an empty object when there is no key.
 */
export function idempotencyHeader(options: IRedeliverArgs | undefined): {
  "Idempotency-Key"?: string;
} {
  return options?.idempotencyKey === undefined ? {} : { "Idempotency-Key": options.idempotencyKey };
}
