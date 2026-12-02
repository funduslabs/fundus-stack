import { createInstance } from "i18next";
import type { DateInput, PlatformI18n } from "../interfaces/Platform.ts";
import type { TranslationResource } from "../interfaces/ModuleRoutes.ts";
import type { Language } from "../languages.ts";
import { formatRelativeTime } from "./formatRelativeTime.ts";

export interface CreateModuleI18nInput {
  /** The i18n namespace: the product's slug. */
  readonly namespace: string;
  readonly language: Language;
  /** Loaded resources; English is the fallback for missing keys. */
  readonly resources: Readonly<Partial<Record<Language, TranslationResource>>>;
}

/**
 * The `i18n` member of a platform object: an i18next instance of its own per
 * product (i18next is not shared between remotes, ADR G-0016), initialised
 * synchronously from loaded resources, with `t` bound to the product's
 * namespace and `Intl` formatters for the language.
 */
export function createModuleI18n({ namespace, language, resources }: CreateModuleI18nInput): PlatformI18n {
  const instance = createInstance();
  void instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "de"],
    ns: [namespace],
    defaultNS: namespace,
    resources: Object.fromEntries(
      Object.entries(resources).map(([resourceLanguage, resource]) => [
        resourceLanguage,
        { [namespace]: resource },
      ]),
    ),
    initAsync: false,
    // React escapes when it renders; escaping here would show `&amp;`.
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  const translate = instance.getFixedT(language, namespace);
  return Object.freeze({
    t: (key: string, values?: Readonly<Record<string, string | number>>) =>
      String(values === undefined ? translate(key) : translate(key, values)),
    language,
    formatDate: (value: DateInput, options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(language, options).format(toDate(value)),
    formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(language, options).format(value),
    formatRelativeTime: (value: DateInput, now?: DateInput) =>
      formatRelativeTime(language, toDate(value), now === undefined ? new Date() : toDate(now)),
  });
}

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}
