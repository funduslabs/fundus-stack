import { AppShell, AppShellBody, AppShellTopBar } from "@fundusstack/ui";
import { Outlet } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useUnavailableModule } from "../hooks/useUnavailableModule.ts";
import { NotificationsMenu } from "../modules/notifications/components/NotificationsMenu.tsx";
import { ProductFocusProvider } from "../providers/ProductFocusProvider.tsx";
import { AreaName } from "./AreaName.tsx";
import { HostCommandMenu } from "./HostCommandMenu.tsx";
import { OrganizationMenu } from "./OrganizationMenu.tsx";
import { ProductSwitcher } from "./ProductSwitcher.tsx";
import { ShellSidebar } from "./ShellSidebar.tsx";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The frame of the console (`AppShell` of `@fundusstack/ui`): a bar across
 * the whole window with the organization menu and the product switcher
 * on the left, the command menu (⌘K) in its middle and the notifications
 * and the user menu on the right; the sidebar with the navigation of what the switcher selected,
 * none for a product that could not be loaded; and the page of the route.
 *
 * @returns The frame.
 */
export function Shell(): JSX.Element {
  const { i18n } = useHost();
  // An unavailable module has no pages to navigate: its page fills the whole width.
  const unavailable = useUnavailableModule();
  return (
    <ProductFocusProvider>
      <AppShell
        sidebar={unavailable ? undefined : <ShellSidebar />}
        navigationTitle={<AreaName />}
        topBar={
          <AppShellTopBar
            start={
              <>
                <OrganizationMenu />
                <span aria-hidden="true" className="text-fg-subtle">
                  {i18n.t("shell.separator")}
                </span>
                <ProductSwitcher />
              </>
            }
            center={<HostCommandMenu />}
            end={
              <>
                <NotificationsMenu />
                <UserMenu />
              </>
            }
          />
        }
      >
        <AppShellBody>
          <Outlet />
        </AppShellBody>
      </AppShell>
    </ProductFocusProvider>
  );
}
