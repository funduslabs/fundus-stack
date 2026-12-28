import type { Language } from "@fundusstack/module-sdk";
import { TIME_UNITS } from "../constants/TIME_UNITS.ts";

/**
 * How long ago a timestamp was, in the longest unit that fits, e.g. "3 days
 * ago"; "now" within the last minute, and for a clock that is slightly ahead.
 *
 * @param language The language of the page.
 * @param timestamp The timestamp (ISO 8601).
 * @param now The time to count from, in milliseconds; the current time by default.
 * @returns The text.
 */
export function formatTimeAgo(language: Language, timestamp: string, now: number = Date.now()): string {
  const seconds = (now - Date.parse(timestamp)) / 1000;
  const unit = TIME_UNITS.find(([, length]) => seconds >= length);
  if (unit === undefined)
    return new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(0, "second");
  const [name, length] = unit;
  return new Intl.RelativeTimeFormat(language).format(-Math.floor(seconds / length), name);
}
