import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ISidebarHostItemProps } from "../interfaces/ISidebarHostItemProps.ts";
import { SidebarNavigationItem } from "./SidebarNavigationItem.tsx";

/**
 * A page of the platform in the sidebar.
 *
 * @param props See {@link ISidebarHostItemProps}.
 * @returns The entry.
 */
export function SidebarHostItem({ entry, currentPath }: ISidebarHostItemProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <SidebarNavigationItem
      path={entry.path}
      icon={entry.icon}
      label={i18n.t(entry.label)}
      isActive={entry.path === currentPath}
    />
  );
}
