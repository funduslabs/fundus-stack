import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { INotificationsTextKey } from "../interfaces/INotificationsTextKey.ts";
import type { INotificationsTranslate } from "../interfaces/INotificationsTranslate.ts";
import de from "../locales/de/notifications.json";
import en from "../locales/en/notifications.json";

/** The i18next namespace of the notifications' texts. */
const NAMESPACE = "notifications";

/**
 * The texts of the notifications in `language`, from an i18next
 * instance of their own. English stands in for a text the language does
 * not have.
 *
 * @param language The language of the console.
 * @returns The notifications' `t`, fixed to that language.
 */
export function createNotificationsTranslate(language: Language): INotificationsTranslate {
  const instance = createInstance();
  void instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: [...SUPPORTED_LANGUAGES],
    ns: [NAMESPACE],
    defaultNS: NAMESPACE,
    resources: { en: { [NAMESPACE]: en }, de: { [NAMESPACE]: de } },
    initAsync: false,
    // React escapes when it renders.
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  const t = instance.getFixedT(language, NAMESPACE);
  const translate = (
    key: INotificationsTextKey,
    values: Readonly<Record<string, string | number>> = {},
  ): string => t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<INotificationsTextKey>((key, options) => t(key, options)),
  });
}
