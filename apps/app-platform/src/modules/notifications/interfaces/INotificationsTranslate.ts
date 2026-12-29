import type { IFixedText } from "@fundusstack/module-sdk";
import type { INotificationsTextKey } from "./INotificationsTextKey.ts";

/** Returns a text of the notifications in the language of the console. */
export interface INotificationsTranslate {
  /**
   * @param key The text's key, e.g. `markReadFor`.
   * @param values The values its placeholders take, e.g. `{ title: "Server approved" }`.
   * @returns The text, in English when the language has none.
   */
  (key: INotificationsTextKey, values?: Readonly<Record<string, string | number>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<INotificationsTextKey>;
}
