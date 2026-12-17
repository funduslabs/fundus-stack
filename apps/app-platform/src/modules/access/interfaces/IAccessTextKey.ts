import type en from "../locales/en/access.json";

/**
 * The key of a text of the access screens in
 * `locales/<language>/access.json`, e.g. `rolesCreate`; a text with plural
 * forms by its key without `_one` or `_other`.
 */
export type IAccessTextKey = keyof typeof en extends infer TKey
  ? TKey extends `${infer TBase}_${"one" | "other"}`
    ? TBase
    : TKey
  : never;
