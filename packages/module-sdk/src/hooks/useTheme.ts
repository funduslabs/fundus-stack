import { useSyncExternalStore } from "react";
import type { ITheme } from "../interfaces/ITheme.ts";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/**
 * The current theme; the component renders again when it changes.
 * @returns `light` or `dark`.
 */
export function useTheme(): ITheme {
  const { preferences } = usePlatformRuntime();
  return useSyncExternalStore(preferences.subscribe, () => preferences.get().theme);
}
