import { createInstance, type TFunction } from "i18next";
import type { Language } from "@fundusstack/module-sdk";
import de from "../locales/de/host.json";
import en from "../locales/en/host.json";

/** The i18n namespace of the host's own texts. */
const NAMESPACE = "platform";

/** The host's own texts and the language of the page. */
export interface HostI18n {
  readonly language: Language;
  /** A text of the host by key, e.g. `shell.signOut`. */
  readonly t: TFunction<typeof NAMESPACE>;
  /** The text of a localized manifest text in the page's language, English as fallback. */
  readonly pick: (text: Readonly<Record<string, string>>) => string;
}

/**
 * The host's i18next instance with its English and German texts (ADR G-0011
 * §10). Products get their own instance through `createPlatform`.
 */
export function createHostI18n(language: Language): HostI18n {
  const instance = createInstance();
  void instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "de"],
    ns: [NAMESPACE],
    defaultNS: NAMESPACE,
    resources: { en: { [NAMESPACE]: en }, de: { [NAMESPACE]: de } },
    initAsync: false,
    // React escapes when it renders.
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  return {
    language,
    t: instance.getFixedT(language, NAMESPACE),
    pick: (text) => text[language] ?? text["en"] ?? "",
  };
}
