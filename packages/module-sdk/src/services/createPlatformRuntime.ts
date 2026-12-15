import type { ICreatePlatformRuntimeArgs } from "../interfaces/ICreatePlatformRuntimeArgs.ts";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import { createEventBus } from "./createEventBus.ts";
import { createPreferencesStore } from "./createPreferencesStore.ts";

/**
 * What every module of a page shares, created once by the host: the event
 * bus on the realtime channel, and the language and theme of the user.
 * Render `PlatformRuntimeProvider` with it above every module.
 *
 * ```tsx
 * const runtime = createPlatformRuntime({ server: createEventStream({ tenantId }), language: "de", theme: "light" });
 * runtime.preferences.set({ theme: "dark" }); // useTheme() renders again
 * ```
 * @param args The realtime channel, the language, the theme and where errors of handlers go.
 * @returns The event bus and the store of the language and theme.
 */
export function createPlatformRuntime({
  server,
  onError,
  language,
  theme,
}: ICreatePlatformRuntimeArgs): IPlatformRuntime {
  return Object.freeze({
    bus: createEventBus({
      ...(server === undefined ? {} : { server }),
      ...(onError === undefined ? {} : { onError }),
    }),
    preferences: createPreferencesStore({ language, theme }),
  });
}
