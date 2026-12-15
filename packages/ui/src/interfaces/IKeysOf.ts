/**
 * The keys of the i18next resource `T`, dotted, with the plural suffixes of
 * i18next removed (`loginScreen.attemptsRemaining`).
 */
export type IKeysOf<TValue, TPrefix extends string = ""> = {
  [TKey in keyof TValue & string]: TValue[TKey] extends string
    ? `${TPrefix}${TKey extends `${infer TBase}_${"zero" | "one" | "two" | "few" | "many" | "other"}` ? TBase : TKey}`
    : IKeysOf<TValue[TKey], `${TPrefix}${TKey}.`>;
}[keyof TValue & string];
