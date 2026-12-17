import type { IWebhooksTextKey } from "./IWebhooksTextKey.ts";

/** Returns a text of the webhook screens in the language of the console. */
export interface IWebhooksTranslate {
  /**
   * @param key The text's key, e.g. `title`.
   * @param values The values its placeholders take.
   * @returns The text, in English when the language has none.
   */
  (key: IWebhooksTextKey, values?: Readonly<Record<string, string | number>>): string;
}
