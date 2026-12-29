import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { IDirectoryTextKey } from "../interfaces/IDirectoryTextKey.ts";
import type { IDirectoryTranslate } from "../interfaces/IDirectoryTranslate.ts";
import de from "../locales/de/directory.json";
import en from "../locales/en/directory.json";

/** The i18next namespace of the directory screens' texts. */
const NAMESPACE = "directory";

/**
 * The texts of the directory screens in `language`, from an i18next
 * instance of their own. English stands in for a text the language does
 * not have.
 *
 * @param language The language of the console.
 * @returns The screens' `t`, fixed to that language.
 */
export function createDirectoryTranslate(language: Language): IDirectoryTranslate {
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
    key: IDirectoryTextKey,
    values: Readonly<Record<string, string | number | null | undefined>> = {},
  ): string => t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<IDirectoryTextKey>((key, options) => t(key, options)),
  });
}
