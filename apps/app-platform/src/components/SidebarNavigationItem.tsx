import { NavigationIcon, SidebarItem } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import type { ISidebarNavigationItemProps } from "../interfaces/ISidebarNavigationItemProps.ts";

/**
 * An entry of the sidebar's navigation.
 *
 * @param props See {@link ISidebarNavigationItemProps}.
 * @returns The entry.
 */
export function SidebarNavigationItem({
  path,
  icon,
  label,
  isActive,
}: ISidebarNavigationItemProps): JSX.Element {
  return (
    <SidebarItem asChild isActive={isActive} icon={<NavigationIcon name={icon} />}>
      {/* Current only where the sidebar says so, not wherever the path is an ancestor of the page. */}
      <Link to={path} activeOptions={{ exact: true }}>
        {label}
      </Link>
    </SidebarItem>
  );
}
