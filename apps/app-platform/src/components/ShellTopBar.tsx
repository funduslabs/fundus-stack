import { AppShellTopBar } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IShellProps } from "../interfaces/IShellProps.ts";
import { HostCommandMenu } from "./HostCommandMenu.tsx";
import { OrganizationMenu } from "./OrganizationMenu.tsx";
import { ProductSwitcher } from "./ProductSwitcher.tsx";
import { ShellSeparator } from "./ShellSeparator.tsx";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The bar across the top of the console: the organization menu and the
 * product switcher, the command menu, and the given actions with the user menu.
 *
 * @param props See {@link IShellProps}.
 * @returns The bar.
 */
export function ShellTopBar({ actions }: IShellProps): JSX.Element {
  return (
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
  );
}
