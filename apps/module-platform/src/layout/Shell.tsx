import { AppShell, AppShellBody, AppShellHeader } from "@funduslabs/ui";
import { Outlet } from "@tanstack/react-router";
import { HostCommandMenu } from "../commands/HostCommandMenu.tsx";
import { useHost } from "../host/HostContext.tsx";
import { useCurrentProduct } from "./useCurrentProduct.ts";
import { ShellSidebar } from "./ShellSidebar.tsx";

/**
 * The frame of the console (`AppShell` of `@funduslabs/ui`): the sidebar
 * with product switcher, navigation and user menu, a header naming the
 * tenant and the current product with the command menu (⌘K), and the page
 * of the route.
 */
export function Shell() {
  const { i18n, session } = useHost();
  const current = useCurrentProduct();
  return (
    <AppShell
      sidebar={<ShellSidebar />}
      labels={{ navigation: i18n.t("shell.navigation"), openNavigation: i18n.t("shell.openNavigation") }}
    >
      <AppShellHeader>
        <p className="min-w-0 truncate text-base text-fg-muted">
          <span>{session.tenant.name}</span>
          {current && (
            <>
              <span aria-hidden="true"> / </span>
              <span className="text-fg">{i18n.pick(current.name)}</span>
            </>
          )}
        </p>
        <HostCommandMenu />
      </AppShellHeader>
      <AppShellBody>
        <Outlet />
      </AppShellBody>
    </AppShell>
  );
}
