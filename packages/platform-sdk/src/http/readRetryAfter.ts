/** `Retry-After` of an answer in seconds, as `{ retryAfter }`; empty without one. */
export function readRetryAfter(response: Response): { retryAfter?: number } {
  const retryAfter = Number(response.headers.get("retry-after") ?? Number.NaN);
  return Number.isFinite(retryAfter) ? { retryAfter } : {};
}
