import { DropdownMenuItem, NavigationIcon } from "@fundusstack/module-sdk/components";
import { useLocation, useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IOrganizationMenuItemProps } from "../interfaces/IOrganizationMenuItemProps.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { shownNavigationLabelOf } from "../services/shownNavigationLabelOf.ts";

/**
 * A page of the organization in the organization menu; current while it or one of its pages is open.
 *
 * @param props See {@link IOrganizationMenuItemProps}.
 * @returns The menu item.
 */
export function OrganizationMenuItem({ entry }: IOrganizationMenuItemProps): JSX.Element {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  function handleSelect(): void {
    void navigate({ to: entry.path });
  }
  return (
    <DropdownMenuItem
      onSelect={handleSelect}
      aria-current={isActivePath(pathname, entry.path) ? "page" : undefined}
    >
      <NavigationIcon name={entry.icon} />
      <span className="flex-1 truncate">{shownNavigationLabelOf(entry, i18n)}</span>
    </DropdownMenuItem>
  );
}
