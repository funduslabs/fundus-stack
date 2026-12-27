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
  count,
  items,
  isOpen = false,
}: ISidebarNavigationItemProps): JSX.Element {
  return (
    <SidebarItem
      asChild
      isActive={isActive}
      icon={icon === undefined ? undefined : <NavigationIcon name={icon} />}
      items={items}
      isOpen={isOpen}
      count={
        // In the font of the label and closer to the edge than in the shared entry.
        count === undefined ? undefined : (
          <span className="-mr-0.5 text-base font-medium normal-nums">{count}</span>
        )
      }
    >
      {/* Current only where the sidebar says so, not wherever the path is an ancestor of the page. */}
      <Link to={path} activeOptions={{ exact: true }}>
        {label}
      </Link>
    </SidebarItem>
  );
}
