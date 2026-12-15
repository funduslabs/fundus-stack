import type en from "../locales/en/ui.json";

/** The keys below `T`, dotted, with the plural suffixes of i18next removed (`attemptsRemaining`). */
type IKeysOf<T, TPrefix extends string = ""> = {
  [TKey in keyof T & string]: T[TKey] extends string
    ? `${TPrefix}${TKey extends `${infer TBase}_${"zero" | "one" | "two" | "few" | "many" | "other"}` ? TBase : TKey}`
    : IKeysOf<T[TKey], `${TPrefix}${TKey}.`>;
}[keyof T & string];

/** The key of a text of the UI kit in `locales/<language>/ui.json`, e.g. `dialog.close`. */
export type IUiTextKey = IKeysOf<typeof en>;
