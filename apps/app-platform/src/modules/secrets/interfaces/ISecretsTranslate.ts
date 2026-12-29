import type { IFixedText } from "@fundusstack/module-sdk";
import type { ISecretsTextKey } from "./ISecretsTextKey.ts";

/** Returns a text of the secret pages in the language of the console. */
export interface ISecretsTranslate {
  /**
   * @param key The text's key, e.g. `title`.
   * @param values The values its placeholders take.
   * @returns The text, in English when the language has none.
   */
  (key: ISecretsTextKey, values?: Readonly<Record<string, string | number>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<ISecretsTextKey>;
}
