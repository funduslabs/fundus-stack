import type { IDevHostTextKey } from "./IDevHostTextKey.ts";

/** Returns a text of the development host in the language of its test user. */
export interface IDevHostTranslate {
  /**
   * @param key The text's key, e.g. `applyPermissions`.
   * @param values The values its placeholders take, e.g. `{ slug: "notes" }`.
   * @returns The text, in English when the language has none.
   */
  (key: IDevHostTextKey, values?: Readonly<Record<string, string | number>>): string;
}
