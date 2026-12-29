import type { IFixedText } from "@fundusstack/module-sdk";
import type { IAccessTextKey } from "./IAccessTextKey.ts";

/** Returns a text of the access screens in the language of the console. */
export interface IAccessTranslate {
  /**
   * @param key The text's key, e.g. `rolesCreate`.
   * @param values The values its placeholders take, e.g. `{ name: "Admin" }`, and `count` for plural forms.
   * @returns The text, in English when the language has none.
   */
  (key: IAccessTextKey, values?: Readonly<Record<string, string | number | null | undefined>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<IAccessTextKey>;
}
