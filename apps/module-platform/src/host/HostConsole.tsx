import { PlatformClientProvider } from "@funduslabs/platform-sdk/react";
import { Toaster, TooltipProvider } from "@funduslabs/ui";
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

/** The console of a booted host: its providers, the router and the toaster. */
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
            <TooltipProvider>
              <RouterProvider router={host.router} />
              <Toaster />
            </TooltipProvider>
          </PlatformClientProvider>
        </QueryClientProvider>
      </FederationProvider>
    </HostProvider>
  );
}
