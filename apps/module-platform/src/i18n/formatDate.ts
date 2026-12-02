import type { HostI18n } from "./createHostI18n.ts";

/** A timestamp of the platform as a date in the page's language, `fallback` without one. */
export function formatDate(i18n: HostI18n, timestamp: string | null | undefined, fallback: string): string {
  if (timestamp === null || timestamp === undefined) return fallback;
  return new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }).format(new Date(timestamp));
}
