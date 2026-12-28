import type { JSX } from "react";
import { useSettingsSubPages } from "../hooks/useSettingsSubPages.ts";
import type { ISidebarSettingsItemsProps } from "../interfaces/ISidebarSettingsItemsProps.ts";
import { SidebarNavigationItem } from "./SidebarNavigationItem.tsx";

/**
 * The sub-items of a page with settings: the products of "Product Settings", the sections of "Organization Settings".
 *
 * @param props See {@link ISidebarSettingsItemsProps}.
 * @returns The entries.
 */
export function SidebarSettingsItems({ of, currentPath }: ISidebarSettingsItemsProps): JSX.Element {
  return (
    <>
      {useSettingsSubPages()[of].map(({ slug, name, path }) => (
        <SidebarNavigationItem key={slug} path={path} label={name} isActive={path === currentPath} />
      ))}
    </>
  );
}
