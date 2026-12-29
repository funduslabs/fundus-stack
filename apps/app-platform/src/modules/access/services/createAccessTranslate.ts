import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { IAccessTextKey } from "../interfaces/IAccessTextKey.ts";
import type { IAccessTranslate } from "../interfaces/IAccessTranslate.ts";
import de from "../locales/de/access.json";
import en from "../locales/en/access.json";

/** The i18next namespace of the access screens' texts. */
const NAMESPACE = "access";

/**
 * The texts of the access screens in `language`, from an i18next instance
 * of their own. English stands in for a text the language does not have.
 *
 * @param language The language of the console.
 * @returns The screens' `t`, fixed to that language.
 */
export function createAccessTranslate(language: Language): IAccessTranslate {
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
    key: IAccessTextKey,
    values: Readonly<Record<string, string | number | null | undefined>> = {},
  ): string => t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<IAccessTextKey>((key, options) => t(key, options)),
  });
}
