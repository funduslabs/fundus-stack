import type { IPreferences } from "../interfaces/IPreferences.ts";
import type { IPreferencesStore } from "../interfaces/IPreferencesStore.ts";

/**
 * The language and theme of a page, which `useLanguage` and `useTheme`
 * read; the host changes them when the user does.
 * @param initial The values when the page starts.
 * @returns The store.
 */
export function createPreferencesStore(initial: IPreferences): IPreferencesStore {
  let current: IPreferences = Object.freeze({ language: initial.language, theme: initial.theme });
  const listeners = new Set<() => void>();
  return {
    get: () => current,
    set(changes) {
      const next = { ...current, ...changes };
      if (next.language === current.language && next.theme === current.theme) return;
      current = Object.freeze(next);
      for (const listener of Array.from(listeners)) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
