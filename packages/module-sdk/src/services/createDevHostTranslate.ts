import { createInstance } from "i18next";
import type { IDevHostTranslate } from "../interfaces/IDevHostTranslate.ts";
import { type Language, SUPPORTED_LANGUAGES } from "../languages.ts";
import de from "../locales/de/devHost.json";
import en from "../locales/en/devHost.json";

/** The i18next namespace of the development host's texts. */
const NAMESPACE = "devHost";

/**
 * The texts of the development host in `language`, from an i18next
 * instance of its own, apart from the module's translations. English
 * stands in for a text the language does not have.
 *
 * @param language The language of the test user.
 * @returns The development host's `t`, fixed to that language.
 */
export function createDevHostTranslate(language: Language): IDevHostTranslate {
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
  return (key, values = {}) => t(key, values);
}
