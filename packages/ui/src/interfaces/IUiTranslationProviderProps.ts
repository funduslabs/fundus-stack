import { type ReactNode } from "react";

/** Props of {@link UiTranslationProvider}. */
export interface IUiTranslationProviderProps {
  /** The language of the page, a BCP 47 tag such as `de`; the kit falls back to English for others. */
  readonly language: string;
  readonly children?: ReactNode;
}
