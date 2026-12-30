/**
 * The day of a date in the browser's time zone.
 *
 * @param date The date.
 * @returns The day, `YYYY-MM-DD`.
 */
export function dayOfDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
