import type { IUiTextKey } from "./IUiTextKey.ts";

/** Returns a text of the UI kit in the current language. */
export interface IUiTranslate {
  /**
   * @param key The text's key, e.g. `dataTable.sortBy`.
   * @param values The values its placeholders take, e.g. `{ column: "Name" }`; `count` picks the plural form.
   * @returns The text, in English when the language has none.
   */
  (key: IUiTextKey, values?: Readonly<Record<string, string | number>>): string;
}
