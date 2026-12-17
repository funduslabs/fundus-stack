import { PlatformRuntimeProvider, PluginRegistryProvider } from "@fundusstack/module-sdk/host";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { Toaster, TooltipProvider, UiTranslationProvider } from "@fundusstack/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { useMemo, useSyncExternalStore } from "react";
import type { BootedHost } from "../services/bootHost.ts";
import { createHostI18n } from "../services/createHostI18n.ts";
import { StartupLoadingPage } from "../pages/StartupLoadingPage.tsx";
import { HostProvider } from "../providers/HostProvider.tsx";
import { useIsStarting } from "../hooks/useIsStarting.ts";

export interface HostConsoleProps {
  readonly host: BootedHost;
  /** Ends the session and leaves the console. */
  readonly signOut: () => void;
}

/**
 * The console of a booted host: its providers, the plugins and the event
 * bus of the modules, the language of the UI kit, which the modules share,
 * the router and the toaster. It shows a loading screen until the modules
 * have arrived (`useIsStarting`), and renders again when the user's
 * permissions, language or theme or the modules change.
 */
export function HostConsole({ host, signOut }: HostConsoleProps) {
  const { fetch, events } = host;
  const session = useSyncExternalStore(host.access.subscribe, host.access.session);
  const modules = useSyncExternalStore(host.modules.subscribe, host.modules.states);
  const preferences = useSyncExternalStore(host.preferences.subscribe, host.preferences.get);
  const i18n = useMemo(() => createHostI18n(preferences.language), [preferences.language]);
  const isStarting = useIsStarting(host.openedAt, modules);
  const value = {
    session,
    modules,
    i18n,
    preferences,
    setPreferences: host.preferences.set,
    fetch,
    events,
    signOut,
  };
  return (
    <HostProvider value={value}>
      <QueryClientProvider client={host.queryClient}>
        <PlatformClientProvider
          client={host.platformClient}
          tenantId={session.tenant.id}
          principalId={session.principal.id}
        >
          <PluginRegistryProvider registry={host.modules.registry}>
            <PlatformRuntimeProvider runtime={host.runtime}>
              <UiTranslationProvider language={i18n.language}>
                <TooltipProvider>
                  {isStarting ? <StartupLoadingPage i18n={i18n} /> : <RouterProvider router={host.router} />}
                  <Toaster />
                </TooltipProvider>
              </UiTranslationProvider>
            </PlatformRuntimeProvider>
          </PluginRegistryProvider>
        </PlatformClientProvider>
      </QueryClientProvider>
    </HostProvider>
  );
}
