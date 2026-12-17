import type en from "../locales/en/directory.json";

/**
 * The key of a text of the directory screens in
 * `locales/<language>/directory.json`, e.g. `usersTitle`; a text with
 * plural forms by its key without `_one` or `_other`.
 */
export type IDirectoryTextKey = keyof typeof en extends infer TKey
  ? TKey extends `${infer TBase}_${"one" | "other"}`
    ? TBase
    : TKey
  : never;
