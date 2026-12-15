import { type JSX, type ReactNode, useMemo } from "react";
import { createUiTranslate } from "../services/createUiTranslate.ts";
import { UiTranslationContext } from "./UiTranslationContext.ts";

/** Props of {@link UiTranslationProvider}. */
export interface IUiTranslationProviderProps {
  /** The language of the page, a BCP 47 tag such as `de`; the kit falls back to English for others. */
  readonly language: string;
  readonly children?: ReactNode;
}

/**
 * Sets the language of every component of the UI kit below it. The host
 * renders it once at its root with the user's language, so the modules,
 * which share the kit with the host, get the same language without doing
 * anything. Without it the kit speaks English.
 *
 * @param props See {@link IUiTranslationProviderProps}.
 * @returns The children, with the kit's texts in `language`.
 */
export function UiTranslationProvider({ language, children }: IUiTranslationProviderProps): JSX.Element {
  const translate = useMemo(() => createUiTranslate(language), [language]);
  return <UiTranslationContext.Provider value={translate}>{children}</UiTranslationContext.Provider>;
}
