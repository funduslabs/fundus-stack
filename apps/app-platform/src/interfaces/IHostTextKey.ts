import type en from "../locales/en/host.json";

/** The dotted keys of the texts below `TValue`; a text with plural forms by its key without `_one` or `_other`. */
type IKeysBelow<TValue, TPrefix extends string = ""> = {
  [TKey in keyof TValue & string]: TValue[TKey] extends string
    ? `${TPrefix}${TKey extends `${infer TBase}_${"one" | "other"}` ? TBase : TKey}`
    : IKeysBelow<TValue[TKey], `${TPrefix}${TKey}.`>;
}[keyof TValue & string];

/** The key of a text of the host in `locales/<language>/host.json`, e.g. `shell.signOut`. */
export type IHostTextKey = IKeysBelow<typeof en>;
