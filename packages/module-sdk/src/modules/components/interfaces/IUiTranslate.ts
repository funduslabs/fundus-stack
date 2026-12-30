import type { IFixedText } from "../../recording/interfaces/IFixedText.ts";
import type { IUiTextKey } from "./IUiTextKey.ts";

/** Returns a text of the UI kit in the current language. */
export interface IUiTranslate {
  /**
   * @param key The text's key, e.g. `dataTable.sortBy`.
   * @param values The values its placeholders take, e.g. `{ column: "Name" }`; `count` picks the plural form.
   * @returns The text, in English when the language has none.
   */
  (key: IUiTextKey, values?: Readonly<Record<string, string | number>>): string;
  /** The language as set for the page, a BCP 47 tag, for dates and numbers. */
  readonly language: string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<IUiTextKey>;
}
