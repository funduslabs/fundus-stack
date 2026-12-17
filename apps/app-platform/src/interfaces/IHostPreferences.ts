import type { Language } from "@fundusstack/module-sdk";
import type { IThemeChoice } from "./IThemeChoice.ts";

/** The language and theme of the console as the user chose them. */
export interface IHostPreferences {
  /** The language of the console and of every module. */
  readonly language: Language;
  /** `system` follows the operating system; modules get the theme it resolves to. */
  readonly theme: IThemeChoice;
}
