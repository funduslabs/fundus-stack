import { PlatformRuntimeProvider } from "@fundusstack/module-sdk/host";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { Toaster, TooltipProvider, UiTranslationProvider } from "@fundusstack/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { BootedHost } from "../bootstrap/bootHost.ts";
import { FederationProvider } from "../slots/FederationContext.tsx";
import { HostProvider } from "./HostContext.tsx";

export interface HostConsoleProps {
  readonly host: BootedHost;
  /** Ends the session and leaves the console. */
  readonly signOut: () => void;
}

/**
 * The console of a booted host: its providers, the event bus of the products,
 * the language of the UI kit, which the products share, the router and the toaster.
 */
export function HostConsole({ host, signOut }: HostConsoleProps) {
  const { session, loaded, unavailable, i18n, fetch } = host;
  return (
    <HostProvider value={{ session, loaded, unavailable, i18n, fetch, signOut }}>
      <FederationProvider runtime={host.federation}>
        <QueryClientProvider client={host.queryClient}>
          <PlatformClientProvider
            client={host.platformClient}
            tenantId={session.tenant.id}
            principalId={session.principal.id}
          >
            <PlatformRuntimeProvider runtime={host.runtime}>
              <UiTranslationProvider language={i18n.language}>
                <TooltipProvider>
                  <RouterProvider router={host.router} />
                  <Toaster />
                </TooltipProvider>
              </UiTranslationProvider>
            </PlatformRuntimeProvider>
          </PlatformClientProvider>
        </QueryClientProvider>
      </FederationProvider>
    </HostProvider>
  );
}
