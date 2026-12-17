import type { INotificationsTextKey } from "./INotificationsTextKey.ts";

/** Returns a text of the notifications in the language of the console. */
export interface INotificationsTranslate {
  /**
   * @param key The text's key, e.g. `markReadFor`.
   * @param values The values its placeholders take, e.g. `{ title: "Server approved" }`.
   * @returns The text, in English when the language has none.
   */
  (key: INotificationsTextKey, values?: Readonly<Record<string, string | number>>): string;
}
