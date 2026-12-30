import { createInstance } from "i18next";
import { createFixedText } from "../../recording/services/createFixedText.tsx";
import type { IUiTextKey } from "../interfaces/IUiTextKey.ts";
import type { IUiTranslate } from "../interfaces/IUiTranslate.ts";
import de from "../locales/de/ui.json";
import en from "../locales/en/ui.json";

/** The i18next namespace of the UI kit's texts. */
const NAMESPACE = "ui";

/**
 * The texts of the UI kit in `language`, from an i18next instance of its
 * own that holds every language of `locales/`. English stands in for a
 * language or a text the kit does not have.
 *
 * @param language A BCP 47 language tag, e.g. `de` or `de-AT`.
 * @returns The kit's `t`, fixed to that language.
 */
export function createUiTranslate(language: string): IUiTranslate {
  const instance = createInstance();
  void instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "de"],
    nonExplicitSupportedLngs: true,
    ns: [NAMESPACE],
    defaultNS: NAMESPACE,
    resources: { en: { [NAMESPACE]: en }, de: { [NAMESPACE]: de } },
    initAsync: false,
    // React escapes when it renders.
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  const t = instance.getFixedT(language, NAMESPACE);
  const translate = (key: IUiTextKey, values: Readonly<Record<string, string | number>> = {}): string =>
    t(key, values);
  return Object.assign(translate, {
    language,
    fixed: createFixedText<IUiTextKey>((key, options) => t(key, options)),
  });
}
