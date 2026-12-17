import type { Language } from "@fundusstack/module-sdk";

/**
 * The language of the page before the user's own is known: German for a
 * German browser, else English.
 *
 * @param browserLanguage The browser's language, e.g. `de-AT`.
 * @returns The language.
 */
export function fallbackLanguageOf(browserLanguage: string): Language {
  return browserLanguage.toLowerCase().startsWith("de") ? "de" : "en";
}
