import { createFixedText, type Language, SUPPORTED_LANGUAGES } from "@fundusstack/module-sdk";
import { createInstance } from "i18next";
import type { IIdentityProvidersTextKey } from "../interfaces/IIdentityProvidersTextKey.ts";
import type { IIdentityProvidersTranslate } from "../interfaces/IIdentityProvidersTranslate.ts";
import de from "../locales/de/identityProviders.json";
import en from "../locales/en/identityProviders.json";

/** The i18next namespace of the identity-provider screens' texts. */
const NAMESPACE = "identityProviders";

/**
 * The texts of the identity-provider screens in `language`, from an
 * i18next instance of their own. English stands in for a text the
 * language does not have.
 *
 * @param language The language of the console.
 * @returns The screens' `t`, fixed to that language.
 */
export function createIdentityProvidersTranslate(language: Language): IIdentityProvidersTranslate {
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
    key: IIdentityProvidersTextKey,
    values: Readonly<Record<string, string | number>> = {},
  ): string => t(key, values);
  return Object.assign(translate, {
    fixed: createFixedText<IIdentityProvidersTextKey>((key, options) => t(key, options)),
  });
}
