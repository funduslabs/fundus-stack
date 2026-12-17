/**
 * `expiresAt` at the end of a day picked in a date input (`2027-01-31`), in
 * the browser's time zone, as the platform takes it; nothing without a day.
 *
 * @param date The value of the date input.
 * @returns `{ expiresAt }`, or nothing.
 */
export function expiryOf(date: string): { expiresAt?: string } {
  if (date === "") return {};
  const end = new Date(`${date}T23:59:59.999`);
  return Number.isNaN(end.getTime()) ? {} : { expiresAt: end.toISOString() };
}
