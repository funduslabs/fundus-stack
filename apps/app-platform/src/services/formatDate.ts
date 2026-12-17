import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/**
 * A timestamp of the platform as a date in the page's language, `fallback` without one.
 *
 * @param i18n The host's texts, for the language.
 * @param timestamp The timestamp (ISO 8601).
 * @param fallback The text without a timestamp.
 * @returns The date.
 */
export function formatDate(i18n: IHostI18n, timestamp: string | null | undefined, fallback: string): string {
  if (timestamp === null || timestamp === undefined) return fallback;
  return new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }).format(new Date(timestamp));
}
