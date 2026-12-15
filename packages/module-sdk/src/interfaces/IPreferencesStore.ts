import type { IPreferences } from "./IPreferences.ts";

/** The language and the theme of the page; `useLanguage` and `useTheme` read it. */
export interface IPreferencesStore {
  /** The current values; the same object until one changes. */
  readonly get: () => IPreferences;
  /** Changes the language, the theme or both; every component that reads them renders again. */
  readonly set: (changes: Partial<IPreferences>) => void;
  /** Calls `listener` whenever a value changes; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
}
