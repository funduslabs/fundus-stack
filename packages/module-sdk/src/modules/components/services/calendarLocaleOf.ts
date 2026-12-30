import { memoize } from "@fundusstack/platform-sdk/core";
import type { DayPickerLocale } from "react-day-picker";
import { de } from "react-day-picker/locale/de";
import { enUS } from "react-day-picker/locale/en-US";
import { englishDayLabelOf } from "./englishDayLabelOf.ts";

const englishLocale = memoize((): DayPickerLocale => ({
  ...enUS,
  labels: { ...enUS.labels, labelDayButton: englishDayLabelOf },
}));

/**
 * The names, labels and first day of the week of a calendar in a language of the kit.
 *
 * @param language A BCP 47 language tag, e.g. `de` or `de-AT`.
 * @returns The locale, English for a language the kit does not have.
 */
export function calendarLocaleOf(language: string): DayPickerLocale {
  return language === "de" || language.startsWith("de-") ? de : englishLocale();
}
