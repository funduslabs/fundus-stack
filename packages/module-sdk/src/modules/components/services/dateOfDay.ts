/**
 * The start of a day in the browser's time zone.
 *
 * @param day The day, `YYYY-MM-DD`; empty or missing for none.
 * @returns The date, or `undefined` when the text is no day.
 */
export function dateOfDay(day: string | undefined): Date | undefined {
  if (day === undefined || day === "") return undefined;
  const date = new Date(`${day}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
