import type { Language } from "@fundusstack/module-sdk";
import type { TFunction } from "i18next";
import type { HOST_NAMESPACE } from "../constants/HOST_NAMESPACE.ts";

/** The host's own texts and the language of the page. */
export interface IHostI18n {
  /** The language of the page. */
  readonly language: Language;
  /** A text of the host by key, e.g. `shell.signOut`. */
  readonly t: TFunction<typeof HOST_NAMESPACE>;
  /** The text of a localized manifest text in the page's language, English as fallback. */
  readonly pick: (text: Readonly<Record<string, string>>) => string;
}
