import type { JSX } from "react";
import { useProductSettingsPages } from "../hooks/useProductSettingsPages.ts";
import type { ISidebarProductSettingsProps } from "../interfaces/ISidebarProductSettingsProps.ts";
import { SidebarNavigationItem } from "./SidebarNavigationItem.tsx";

/**
 * The sub-items of "Product Settings": one for each product with settings.
 *
 * @param props See {@link ISidebarProductSettingsProps}.
 * @returns The entries.
 */
export function SidebarProductSettings({ currentPath }: ISidebarProductSettingsProps): JSX.Element {
  return (
    <>
      {useProductSettingsPages().map(({ slug, name, path }) => (
        <SidebarNavigationItem key={slug} path={path} label={name} isActive={path === currentPath} />
      ))}
    </>
  );
}
