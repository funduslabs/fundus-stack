import type { IIdempotencyRecord } from "../interfaces/IIdempotencyRecord.ts";

/**
 * Recreates the stored response of an `Idempotency-Key`.
 *
 * @param record - The stored status, headers and body of the first request with that key.
 * @returns A new response with the same status, headers and body.
 */
export function replayResponse(record: IIdempotencyRecord): Response {
  return new Response(record.body ?? null, {
    status: record.status ?? 200,
    headers: new Headers(record.headers?.map(([name, value]) => [name, value])),
  });
}
