import { SDK_VERSION } from "../constants/SDK_VERSION.ts";
import type { ICreatePlatformRuntimeArgs } from "../interfaces/ICreatePlatformRuntimeArgs.ts";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import { createUsageStore } from "../modules/usage/services/createUsageStore.ts";
import { createEventBus } from "./createEventBus.ts";
import { createPreferencesStore } from "./createPreferencesStore.ts";
import { createSupportStore } from "./createSupportStore.ts";

/**
 * What every module of a page shares, created once by the host: the event
 * bus on the realtime channel, the language and theme of the user, the
 * demo mode of the tenant, the help of the installation and the store of
 * usage events, which `connectUsageReceivers` gives its receivers.
 * Render `PlatformRuntimeProvider` with it above every module.
 *
 * ```tsx
 * const runtime = createPlatformRuntime({ server: createEventStream({ tenantId }), language: "de", theme: "light" });
 * runtime.preferences.set({ theme: "dark" }); // useTheme() renders again
 * ```
 * @param args The realtime channel, the language, the theme, the demo mode, the contact link and where errors of handlers and receivers go.
 * @returns The event bus, the store of the language and theme, the demo mode, the help and the usage events.
 */
export function createPlatformRuntime({
  server,
  onError,
  language,
  theme,
  demoMode = { status: "unknown" },
  supportUrl,
}: ICreatePlatformRuntimeArgs): IPlatformRuntime {
  return Object.freeze({
    bus: createEventBus({
      ...(server === undefined ? {} : { server }),
      ...(onError === undefined ? {} : { onError }),
    }),
    preferences: createPreferencesStore({ language, theme }),
    demoMode,
    support: createSupportStore(supportUrl),
    usage: createUsageStore({ version: SDK_VERSION, onError }),
  });
}
