import type { Language } from "@fundusstack/module-sdk";

/** A timestamp of the API as a date (`withTime`: and time) in the page's language; `undefined` stays empty. */
export function formatDate(language: Language, value: string | null | undefined, withTime = false): string {
  if (value === null || value === undefined) return "";
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  }).format(new Date(value));
}
