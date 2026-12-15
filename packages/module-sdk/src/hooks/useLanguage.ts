import { useSyncExternalStore } from "react";
import type { Language } from "../languages.ts";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/**
 * The current language of the user; the component renders again when it
 * changes. A module brings and loads its own translations for it.
 * @returns `en` or `de`.
 */
export function useLanguage(): Language {
  const { preferences } = usePlatformRuntime();
  return useSyncExternalStore(preferences.subscribe, () => preferences.get().language);
}
