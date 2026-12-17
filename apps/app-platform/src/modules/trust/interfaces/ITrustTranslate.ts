import type { ITrustTextKey } from "./ITrustTextKey.ts";

/** Returns a text of the trust screens in the language of the console. */
export interface ITrustTranslate {
  /**
   * @param key The text's key, e.g. `title`.
   * @param values The values its placeholders take.
   * @returns The text, in English when the language has none.
   */
  (key: ITrustTextKey, values?: Readonly<Record<string, string | number>>): string;
}
