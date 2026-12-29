import type { IFixedText } from "@fundusstack/module-sdk";
import type { IDirectoryTextKey } from "./IDirectoryTextKey.ts";

/** Returns a text of the directory screens in the language of the console. */
export interface IDirectoryTranslate {
  /**
   * @param key The text's key, e.g. `usersTitle`.
   * @param values The values its placeholders take, e.g. `{ name: "Ada" }`, and `count` for plural forms.
   * @returns The text, in English when the language has none.
   */
  (key: IDirectoryTextKey, values?: Readonly<Record<string, string | number | null | undefined>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<IDirectoryTextKey>;
}
