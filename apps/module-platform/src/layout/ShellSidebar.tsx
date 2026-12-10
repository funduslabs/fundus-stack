import { NavigationIcon, Sidebar, SidebarContent, SidebarGroup, SidebarItem } from "@funduslabs/ui";
import { Link, useLocation } from "@tanstack/react-router";
import type { ReactElement } from "react";
import type { HostNavigationEntry } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";
import { hostNavigationOf } from "../router/hostNavigationOf.ts";
import type { HostPageGroup } from "../router/hostPages.tsx";
import { isActivePath, ORGANIZATION_PATH } from "./useCurrentProduct.ts";

/**
 * The sidebar: the host's own pages, one group per loaded product with the navigation of its
 * manifest (only the entries the platform says the user may see), and,
 * below `/organization`, the organization's pages.
 */
export function ShellSidebar() {
  const { i18n, loaded, session } = useHost();
  const pathname = useLocation({ select: (location) => location.pathname });
  const pagesOf = (group: HostPageGroup) => hostNavigationOf(group, session.permissions);
  // The organization's pages only inside its area; elsewhere the product switcher offers them.
  const organization = isActivePath(pathname, ORGANIZATION_PATH) ? pagesOf("organization") : [];
  return (
    <Sidebar>
      <SidebarContent aria-label={i18n.t("shell.mainNavigation")}>
        <SidebarGroup>
          {pagesOf("main").map((entry) => (
            <NavigationItem
              key={entry.id}
              path={entry.path}
              icon={entry.icon}
              label={entry.label(i18n)}
              active={isActivePath(pathname, entry.path)}
            />
          ))}
        </SidebarGroup>
        {loaded.map(({ product }) =>
          product.navigation.length === 0 ? null : (
            <SidebarGroup key={product.slug} label={i18n.pick(product.name)} data-product={product.slug}>
              {product.navigation.flatMap((entry) => navigationItemsOf(entry, pathname, i18n.pick))}
            </SidebarGroup>
          ),
        )}
        {organization.length > 0 && (
          <SidebarGroup label={i18n.t("shell.organization")}>
            {organization.map((entry) => (
              <NavigationItem
                key={entry.id}
                path={entry.path}
                icon={entry.icon}
                label={entry.label(i18n)}
                active={isActivePath(pathname, entry.path)}
              />
            ))}
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

/** A manifest entry and its children, the children indented below it. */
function navigationItemsOf(
  entry: HostNavigationEntry,
  pathname: string,
  pick: (text: HostNavigationEntry["label"]) => string,
  nested = false,
): ReactElement[] {
  return [
    <NavigationItem
      key={entry.path}
      path={entry.path}
      icon={entry.icon}
      label={pick(entry.label)}
      active={isActivePath(pathname, entry.path)}
      nested={nested}
    />,
    ...entry.children.flatMap((child) => navigationItemsOf(child, pathname, pick, true)),
  ];
}

function NavigationItem({
  path,
  icon,
  label,
  active,
  nested = false,
}: {
  path: string;
  icon: string;
  label: string;
  active: boolean;
  nested?: boolean;
}) {
  return (
    <SidebarItem
      asChild
      active={active}
      icon={<NavigationIcon name={icon} />}
      className={nested ? "pl-9" : undefined}
    >
      <Link to={path}>{label}</Link>
    </SidebarItem>
  );
}
