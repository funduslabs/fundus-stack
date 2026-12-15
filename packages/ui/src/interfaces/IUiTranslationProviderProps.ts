import { type ReactNode } from "react";

/** Props of {@link UiTranslationProvider}. */
export interface IUiTranslationProviderProps {
  /** The language of the page, a BCP 47 tag such as `de`; the kit falls back to English for others. */
  readonly language: string;
  /** The part of the page that uses this language. */
  readonly children?: ReactNode;
}
