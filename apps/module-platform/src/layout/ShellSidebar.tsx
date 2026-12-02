import {
  NavigationIcon,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from "@funduslabs/ui";
import { Link, useLocation } from "@tanstack/react-router";
import type { ReactElement } from "react";
import type { HostNavigationEntry } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";
import { hostPages, type HostPageGroup } from "../router/hostPages.tsx";
import { isActivePath } from "./useCurrentProduct.ts";
import { ProductSwitcher } from "./ProductSwitcher.tsx";
import { UserMenu } from "./UserMenu.tsx";

/**
 * The sidebar: the product switcher with the tenant's name, the host's
 * own pages, one group per loaded product with the navigation of its
 * manifest (only the entries the platform says the user may see), and the
 * user menu.
 */
export function ShellSidebar() {
  const { i18n, loaded, session } = useHost();
  const pathname = useLocation({ select: (location) => location.pathname });
  const held = new Set(session.permissions);
  const pagesOf = (group: HostPageGroup) =>
    hostPages
      .flatMap((page) => (page.navigation === undefined ? [] : [page.navigation]))
      .filter(
        (entry) => entry.group === group && (entry.permission === undefined || held.has(entry.permission)),
      );
  const organization = pagesOf("organization");
  return (
    <Sidebar>
      <SidebarHeader>
        <ProductSwitcher />
      </SidebarHeader>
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
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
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
