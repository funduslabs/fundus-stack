import type { IFixedText } from "@fundusstack/module-sdk";
import type { IIdentityTextKey } from "./IIdentityTextKey.ts";

/** Returns a text of the identity screens in the language of the console. */
export interface IIdentityTranslate {
  /**
   * @param key The text's key, e.g. `removeFor`.
   * @param values The values its placeholders take, e.g. `{ name: "Work phone" }`.
   * @returns The text, in English when the language has none.
   */
  (key: IIdentityTextKey, values?: Readonly<Record<string, string | number>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<IIdentityTextKey>;
}
