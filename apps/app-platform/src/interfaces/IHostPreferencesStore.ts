import type { IHostPreferences } from "./IHostPreferences.ts";

/** The language and theme of the console, which the user changes on their profile while the page is open. */
export interface IHostPreferencesStore {
  /** The current values; the same object until one changes. */
  readonly get: () => IHostPreferences;
  /** Changes the language, the theme or both, at once for the console and every module, and keeps them. */
  readonly set: (changes: Partial<IHostPreferences>) => void;
  /** Calls `listener` whenever a value changes; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
}
