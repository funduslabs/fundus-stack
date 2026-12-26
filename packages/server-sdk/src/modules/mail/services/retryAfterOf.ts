/**
 * The seconds an answer asks to wait with `Retry-After`: a number of seconds,
 * or an HTTP date counted from now.
 *
 * @param response - The answer of the mail service.
 * @param now - The moment to count a date from; default now.
 * @returns The seconds, or `undefined` without a readable header.
 */
export function retryAfterOf(response: Response, now: Date = new Date()): number | undefined {
  const header = response.headers.get("retry-after")?.trim();
  if (header === undefined || header === "") return undefined;
  if (/^\d+$/u.test(header)) return Number(header);
  const date = Date.parse(header);
  return Number.isNaN(date) ? undefined : Math.max(0, Math.ceil((date - now.getTime()) / 1000));
}
