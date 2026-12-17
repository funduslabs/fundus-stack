import type { Language } from "@fundusstack/module-sdk";

/** A timestamp of the platform API (ISO 8601) as date and time in the page's language. */
export function formatDateTime(language: Language, timestamp: string | null | undefined): string {
  if (timestamp === null || timestamp === undefined) return "–";
  return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(timestamp),
  );
}
