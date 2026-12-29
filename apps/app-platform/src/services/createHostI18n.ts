import { createFixedText, type Language } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import { HOST_NAMESPACE } from "../constants/HOST_NAMESPACE.ts";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";
import type { IHostTextKey } from "../interfaces/IHostTextKey.ts";
import de from "../locales/de/host.json";
import en from "../locales/en/host.json";

/**
 * The host's i18next instance with its English and German texts.
 * Products get their own instance through `createPlatform`.
 *
 * @param language The language of the page.
 * @returns The host's texts in that language.
 */
export function createHostI18n(language: Language): IHostI18n {
  const instance = createInstance();
  void instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "de"],
    ns: [HOST_NAMESPACE],
    defaultNS: HOST_NAMESPACE,
    resources: { en: { [HOST_NAMESPACE]: en }, de: { [HOST_NAMESPACE]: de } },
    initAsync: false,
    // React escapes when it renders.
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  const t = instance.getFixedT(language, HOST_NAMESPACE);
  return {
    language,
    t,
    fixed: createFixedText<IHostTextKey>((key, options) => t(key, options)),
    pick: (text) => text[language] ?? text["en"] ?? "",
  };
}
