/**
 * The seconds of a `Retry-After` header, which gives seconds or an HTTP date.
 *
 * @param header The header's value, `null` without one.
 * @returns The seconds to wait, `undefined` without a readable header.
 */
export function retryAfterSecondsOf(header: string | null): number | undefined {
  if (header === null) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
  const date = Date.parse(header);
  return Number.isFinite(date) ? Math.max(0, Math.ceil((date - Date.now()) / 1000)) : undefined;
}
