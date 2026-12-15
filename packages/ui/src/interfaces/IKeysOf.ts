/**
 * The keys of the i18next resource `T`, dotted, with the plural suffixes of
 * i18next removed (`loginScreen.attemptsRemaining`).
 */
export type IKeysOf<T, TPrefix extends string = ""> = {
  [TKey in keyof T & string]: T[TKey] extends string
    ? `${TPrefix}${TKey extends `${infer TBase}_${"zero" | "one" | "two" | "few" | "many" | "other"}` ? TBase : TKey}`
    : IKeysOf<T[TKey], `${TPrefix}${TKey}.`>;
}[keyof T & string];
