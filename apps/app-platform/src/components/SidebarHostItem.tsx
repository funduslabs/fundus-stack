import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useNavigationCount } from "../hooks/useNavigationCount.ts";
import type { ISidebarHostItemProps } from "../interfaces/ISidebarHostItemProps.ts";
import { shownNavigationLabelOf } from "../services/shownNavigationLabelOf.ts";
import { SidebarNavigationItem } from "./SidebarNavigationItem.tsx";
import { SidebarSettingsItems } from "./SidebarSettingsItems.tsx";

/**
 * A page of the platform in the sidebar, with the number of what it lists
 * if its entry counts something, and its sub-items.
 *
 * @param props See {@link ISidebarHostItemProps}.
 * @returns The entry.
 */
export function SidebarHostItem({
  entry,
  currentPath,
  isExpanded = false,
}: ISidebarHostItemProps): JSX.Element {
  const { i18n } = useHost();
  const count = useNavigationCount(entry.count);
  return (
    <SidebarNavigationItem
      path={entry.path}
      icon={entry.icon}
      label={shownNavigationLabelOf(entry, i18n)}
      isActive={entry.path === currentPath}
      count={count}
      items={entry.children && <SidebarSettingsItems of={entry.children} currentPath={currentPath} />}
      isOpen={isExpanded}
    />
  );
}
