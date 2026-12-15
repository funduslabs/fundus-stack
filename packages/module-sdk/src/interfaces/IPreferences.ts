import type { Language } from "../languages.ts";
import type { ITheme } from "./ITheme.ts";

/** What the user chose for the whole user interface. */
export interface IPreferences {
  /** The language of the user. */
  readonly language: Language;
  /** `light` or `dark`. */
  readonly theme: ITheme;
}
