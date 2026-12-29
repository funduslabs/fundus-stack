import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { IWebhooksTextKey } from "../interfaces/IWebhooksTextKey.ts";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import de from "../locales/de/webhooks.json";
import en from "../locales/en/webhooks.json";

/** The i18next namespace of the webhook screens' texts. */
const NAMESPACE = "webhooks";

/**
 * The texts of the webhook screens in `language`, from an i18next
 * instance of their own. English stands in for a text the language does
 * not have.
 *
 * @param language The language of the console.
 * @returns The screens' `t`, fixed to that language.
 */
export function createWebhooksTranslate(language: Language): IWebhooksTranslate {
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
  const translate = (key: IWebhooksTextKey, values: Readonly<Record<string, string | number>> = {}): string =>
    t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<IWebhooksTextKey>((key, options) => t(key, options)),
  });
}
