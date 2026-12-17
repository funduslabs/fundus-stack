import type { Language } from "@fundusstack/module-sdk";

/**
 * A timestamp of the API as a date (`shouldShowTime`: and time) in the page's language.
 *
 * @param language The language of the page.
 * @param value The timestamp (ISO 8601).
 * @param shouldShowTime Whether to show the time too.
 * @returns The date, empty without a timestamp.
 */
export function formatTimestamp(
  language: Language,
  value: string | null | undefined,
  shouldShowTime = false,
): string {
  if (value === null || value === undefined) return "";
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    ...(shouldShowTime ? { timeStyle: "short" } : {}),
  }).format(new Date(value));
}
