import { NeverRecord } from "@fundusstack/module-sdk";
import { AppShell, AppShellBody, AppShellTopBar } from "@fundusstack/module-sdk/components";
import { Outlet } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IShellProps } from "../interfaces/IShellProps.ts";
import { useIsRecordablePage } from "../hooks/useIsRecordablePage.ts";
import { useUnavailableModule } from "../hooks/useUnavailableModule.ts";
import { ProductFocusProvider } from "../providers/ProductFocusProvider.tsx";
import { AreaName } from "./AreaName.tsx";
import { HostCommandMenu } from "./HostCommandMenu.tsx";
import { LocalModuleBanner } from "./LocalModuleBanner.tsx";
import { OrganizationMenu } from "./OrganizationMenu.tsx";
import { ProductSwitcher } from "./ProductSwitcher.tsx";
import { ShellSeparator } from "./ShellSeparator.tsx";
import { ShellSidebar } from "./ShellSidebar.tsx";
import { SupportDialog } from "./SupportDialog.tsx";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The frame of the console (`AppShell` of `@fundusstack/module-sdk/components`): the banner of
 * the developer's local modules, if the page loaded any; a bar across
 * the whole window with the organization menu and the product switcher
 * on the left, the command menu (⌘K) in its middle and the actions of the
 * layout route (the notifications) and the user menu on the right; the sidebar with the navigation of what the switcher selected,
 * none for a product that could not be loaded; the page of the route, marked as
 * never recorded where `useIsRecordablePage` says so; and the
 * dialog with the help, which opens above it.
 *
 * @param props See {@link IShellProps}.
 * @returns The frame.
 */
export function Shell({ actions }: IShellProps): JSX.Element {
  // An unavailable module has no pages to navigate: its page fills the whole width.
  const unavailable = useUnavailableModule();
  const isRecordable = useIsRecordablePage();
  return (
    <ProductFocusProvider>
      <AppShell
        banner={<LocalModuleBanner />}
        sidebar={unavailable ? undefined : <ShellSidebar />}
        navigationTitle={<AreaName />}
        topBar={
          <AppShellTopBar
            start={
              <>
                <OrganizationMenu />
                <ShellSeparator />
                <ProductSwitcher />
              </>
            }
            center={<HostCommandMenu />}
            end={
              <>
                {actions}
                <UserMenu />
              </>
            }
          />
        }
      >
        <AppShellBody>
          {/* Marked as well, since the next page is announced while this one still shows. */}
          <NeverRecord isActive={!isRecordable}>
            <Outlet />
          </NeverRecord>
        </AppShellBody>
      </AppShell>
      <SupportDialog />
    </ProductFocusProvider>
  );
}
