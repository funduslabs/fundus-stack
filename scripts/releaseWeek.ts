// When the weekly release may be made, in German time, summer and winter.

/** The hours since Monday 00:00 between which attempts start: Tuesday 09:00 and Thursday 18:00. */
const OPENS = 24 + 9;
const CLOSES = 3 * 24 + 18;

const DAY_MS = 24 * 60 * 60 * 1000;

const germanTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
});

/** The ISO 8601 week of a time in Germany, such as `2026-W53`, and whether a release may be made then. */
export function releaseWeek(time: Date): { readonly week: string; readonly isOpen: boolean } {
  const parts = new Map(germanTime.formatToParts(time).map(({ type, value }) => [type, Number(value)]));
  const at = (type: Intl.DateTimeFormatPartTypes) => parts.get(type) ?? Number.NaN;
  const day = Date.UTC(at("year"), at("month") - 1, at("day"));
  const daysSinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  const hours = daysSinceMonday * 24 + at("hour");

  // A week belongs to the year of its Thursday.
  const thursday = new Date(day + (3 - daysSinceMonday) * DAY_MS);
  const year = thursday.getUTCFullYear();
  const number = Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / (7 * DAY_MS)) + 1;
  return { week: `${year}-W${String(number).padStart(2, "0")}`, isOpen: hours >= OPENS && hours < CLOSES };
}
