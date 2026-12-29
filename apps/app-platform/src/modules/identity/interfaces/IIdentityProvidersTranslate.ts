import type { IFixedText } from "@fundusstack/module-sdk";
import type { IIdentityProvidersTextKey } from "./IIdentityProvidersTextKey.ts";

/** Returns a text of the identity-provider screens in the language of the console. */
export interface IIdentityProvidersTranslate {
  /**
   * @param key The text's key, e.g. `title`.
   * @param values The values its placeholders take.
   * @returns The text, in English when the language has none.
   */
  (key: IIdentityProvidersTextKey, values?: Readonly<Record<string, string | number>>): string;
  /** The text of a key marked as fixed, to show it readable in recordings of the screen. */
  readonly fixed: IFixedText<IIdentityProvidersTextKey>;
}
