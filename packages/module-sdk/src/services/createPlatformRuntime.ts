import type { ICreatePlatformRuntimeArgs } from "../interfaces/ICreatePlatformRuntimeArgs.ts";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import { createEventBus } from "./createEventBus.ts";
import { createPreferencesStore } from "./createPreferencesStore.ts";

/**
 * What every module of a page shares, created once by the host: the event
 * bus on the realtime channel, the language and theme of the user, and the
 * demo mode of the tenant.
 * Render `PlatformRuntimeProvider` with it above every module.
 *
 * ```tsx
 * const runtime = createPlatformRuntime({ server: createEventStream({ tenantId }), language: "de", theme: "light" });
 * runtime.preferences.set({ theme: "dark" }); // useTheme() renders again
 * ```
 * @param args The realtime channel, the language, the theme, the demo mode and where errors of handlers go.
 * @returns The event bus, the store of the language and theme, and the demo mode.
 */
export function createPlatformRuntime({
  server,
  onError,
  language,
  theme,
  demoMode = { status: "unknown" },
}: ICreatePlatformRuntimeArgs): IPlatformRuntime {
  return Object.freeze({
    bus: createEventBus({
      ...(server === undefined ? {} : { server }),
      ...(onError === undefined ? {} : { onError }),
    }),
    preferences: createPreferencesStore({ language, theme }),
    demoMode,
  });
}
