/**
 * The `Idempotency-Key` header of a request, or `undefined` when it is
 * missing or empty.
 */
export function readIdempotencyKeyHeader(request: Request): string | undefined {
  const key = request.headers.get("idempotency-key");
  return key === null || key === "" ? undefined : key;
}
