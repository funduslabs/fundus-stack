import {
  PlatformProvider,
  PlatformRuntimeProvider,
  PluginRegistryProvider,
} from "@fundusstack/module-sdk/host";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { Toaster, TooltipProvider, UiTranslationProvider } from "@fundusstack/module-sdk/components";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { JSX } from "react";
import { useIsStarting } from "../hooks/useIsStarting.ts";
import { useHostPlatform } from "../hooks/useHostPlatform.ts";
import { useHostContextValue } from "../hooks/useHostContextValue.ts";
import type { IHostConsoleProps } from "../interfaces/IHostConsoleProps.ts";
import { StartupLoadingPage } from "./StartupLoadingPage.tsx";
import { HostProvider } from "../providers/HostProvider.tsx";

/**
 * The console of a booted host: its providers, the plugins and the event
 * bus of the modules, the language of the UI kit, which the modules share,
 * the router and the toaster. It shows a loading screen until the modules
 * have arrived (`useIsStarting`), and renders again when the user's
 * permissions, language or theme or the modules change.
 *
 * @param props See {@link IHostConsoleProps}.
 * @returns The console.
 */
export function HostConsole(props: IHostConsoleProps): JSX.Element {
  const { host } = props;
  const value = useHostContextValue(props);
  const { session, modules, i18n } = value;
  const platform = useHostPlatform(value);
  const isStarting = useIsStarting(host.openedAt, modules);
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
                  {isStarting ? (
                    <StartupLoadingPage i18n={i18n} />
                  ) : (
                    <PlatformProvider platform={platform}>
                      <RouterProvider router={host.router} />
                    </PlatformProvider>
                  )}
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
