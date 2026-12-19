/** The languages every Fundus UI speaks . English is the fallback. */
export const SUPPORTED_LANGUAGES = ["en", "de"] as const;

/** One of the supported languages. */
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Whether a value is a supported language.
 *
 * @param value - The value to check, e.g. a form value or a stored setting.
 * @returns `true` when the value is one of `SUPPORTED_LANGUAGES`.
 */
export function isLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.some((language) => language === value);
}
