import { AppShell, AppShellBody, AppShellTopBar } from "@funduslabs/ui";
import { Outlet } from "@tanstack/react-router";
import { HostCommandMenu } from "../commands/HostCommandMenu.tsx";
import { useHost } from "../host/HostContext.tsx";
import { useCurrentProduct } from "./useCurrentProduct.ts";
import { ShellSidebar } from "./ShellSidebar.tsx";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The frame of the console (`AppShell` of `@funduslabs/ui`): a bar across
 * the whole window naming the tenant and the current product, with the
 * command menu (⌘K) in its middle and the user menu on the right; the
 * sidebar with product switcher and navigation; and the page of the route.
 */
export function Shell() {
  const { i18n, session } = useHost();
  const current = useCurrentProduct();
  return (
    <AppShell
      sidebar={<ShellSidebar />}
      topBar={
        <AppShellTopBar
          start={
            <p className="min-w-0 truncate px-1 text-base text-fg-muted">
              <span>{session.tenant.name}</span>
              {current && (
                <>
                  <span aria-hidden="true"> / </span>
                  <span className="text-fg">{i18n.pick(current.name)}</span>
                </>
              )}
            </p>
          }
          center={<HostCommandMenu />}
          end={<UserMenu />}
        />
      }
      labels={{ navigation: i18n.t("shell.navigation"), openNavigation: i18n.t("shell.openNavigation") }}
    >
      <AppShellBody>
        <Outlet />
      </AppShellBody>
    </AppShell>
  );
}
