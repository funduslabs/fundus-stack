import type { IdempotencyRecord } from "../../shared/interfaces/IdempotencyRecord.ts";

/**
 * Recreates the stored response of an `Idempotency-Key`.
 */
export function replayResponse(record: IdempotencyRecord): Response {
  return new Response(record.body ?? null, {
    status: record.status ?? 200,
    headers: new Headers(record.headers?.map(([name, value]) => [name, value])),
  });
}
