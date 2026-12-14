import { AppShell, AppShellBody, AppShellTopBar } from "@funduslabs/ui";
import { Outlet } from "@tanstack/react-router";
import { HostCommandMenu } from "../commands/HostCommandMenu.tsx";
import { useHost } from "../host/HostContext.tsx";
import { OrganizationMenu } from "./OrganizationMenu.tsx";
import { ProductFocusProvider } from "./ProductFocus.tsx";
import { AreaName, ProductSwitcher } from "./ProductSwitcher.tsx";
import { ShellSidebar } from "./ShellSidebar.tsx";
import { useUnavailableProduct } from "./useCurrentProduct.ts";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The frame of the console (`AppShell` of `@funduslabs/ui`): a bar across
 * the whole window with the organization menu and the product switcher
 * on the left, the command menu (⌘K) in its middle and the user menu on the
 * right; the sidebar with the navigation of what the switcher selected,
 * none for a product that could not be loaded; and the page of the route.
 */
export function Shell() {
  const { i18n } = useHost();
  // An unavailable product has no pages to navigate: its page fills the whole width.
  const unavailable = useUnavailableProduct();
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
                  /
                </span>
                <ProductSwitcher />
              </>
            }
            center={<HostCommandMenu />}
            end={<UserMenu />}
          />
        }
        labels={{
          navigation: i18n.t("shell.navigation"),
          openNavigation: i18n.t("shell.openNavigation"),
          closeNavigation: i18n.t("shell.closeNavigation"),
        }}
      >
        <AppShellBody>
          <Outlet />
        </AppShellBody>
      </AppShell>
    </ProductFocusProvider>
  );
}
