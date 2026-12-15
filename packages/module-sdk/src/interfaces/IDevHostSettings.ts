import type { Language } from "../languages.ts";
import type { ITheme } from "./ITheme.ts";

/** What the developer chose in the development host; it is kept across reloads. */
export interface IDevHostSettings {
  /** The permissions of the test user. */
  readonly permissions: readonly string[];
  /** The language. */
  readonly language: Language;
  /** The theme. */
  readonly theme: ITheme;
}
