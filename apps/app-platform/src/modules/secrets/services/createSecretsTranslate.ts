import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { ISecretsTextKey } from "../interfaces/ISecretsTextKey.ts";
import type { ISecretsTranslate } from "../interfaces/ISecretsTranslate.ts";
import de from "../locales/de/secrets.json";
import en from "../locales/en/secrets.json";

/** The i18next namespace of the secret pages' texts. */
const NAMESPACE = "secrets";

/**
 * The texts of the secret pages in `language`, from an i18next instance of
 * their own. English stands in for a text the language does not have.
 *
 * @param language The language of the console.
 * @returns The pages' `t`, fixed to that language.
 */
export function createSecretsTranslate(language: Language): ISecretsTranslate {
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
  const translate = (key: ISecretsTextKey, values: Readonly<Record<string, string | number>> = {}): string =>
    t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<ISecretsTextKey>((key, options) => t(key, options)),
  });
}
