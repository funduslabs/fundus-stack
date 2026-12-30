import { memoize } from "@fundusstack/platform-sdk/core";
import type { Modifiers } from "react-day-picker";

const dayFormat = memoize(() => new Intl.DateTimeFormat("en-US", { dateStyle: "full" }));

/**
 * The accessible name of a day in an English calendar, e.g. "Today, Sunday, December 27, 2026". It holds the number
 * as the button shows it, not "27th": otherwise speech control cannot press what the user reads (WCAG 2.5.3).
 *
 * @param date The day.
 * @param modifiers Whether the day is today or the chosen one.
 * @returns The name of the button.
 */
export function englishDayLabelOf(date: Date, modifiers: Modifiers): string {
  const today = modifiers["today"] ? "Today, " : "";
  const selected = modifiers["selected"] ? ", selected" : "";
  return `${today}${dayFormat().format(date)}${selected}`;
}
