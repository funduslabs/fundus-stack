/**
 * `Retry-After` of an answer in seconds, as `{ retryAfter }`; empty without one.
 *
 * @param response - The HTTP answer whose `Retry-After` header is read.
 * @returns An object with `retryAfter` in seconds, or an empty object when the header is absent or not a number.
 */
export function readRetryAfter(response: Response): { retryAfter?: number } {
  const retryAfter = Number(response.headers.get("retry-after") ?? Number.NaN);
  return Number.isFinite(retryAfter) ? { retryAfter } : {};
}
