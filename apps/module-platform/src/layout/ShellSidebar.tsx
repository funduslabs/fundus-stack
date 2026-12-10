import { NavigationIcon, Sidebar, SidebarContent, SidebarGroup, SidebarItem } from "@funduslabs/ui";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { type ReactElement, useState } from "react";
import type { HostNavigationEntry } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";
import { hostNavigationOf } from "../router/hostNavigationOf.ts";
import type { HostPageGroup } from "../router/hostPages.tsx";
import { isActivePath, ORGANIZATION_PATH, useCurrentProduct } from "./useCurrentProduct.ts";

/**
 * The sidebar, for what the top bar has selected: on a product's pages that
 * product's navigation (only the entries the platform says the user may
 * see), in the organization's area a link back to where the user came from
 * and the organization's pages, elsewhere the host's main pages.
 */
export function ShellSidebar() {
  const { i18n, session } = useHost();
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useCurrentProduct();
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const back = useLastPathOutsideOrganization(pathname, isOrganization);
  const pagesOf = (group: HostPageGroup) =>
    hostNavigationOf(group, session.permissions).map((entry) => (
      <NavigationItem
        key={entry.id}
        path={entry.path}
        icon={entry.icon}
        label={entry.label(i18n)}
        active={isActivePath(pathname, entry.path)}
      />
    ));
  return (
    <Sidebar>
      <SidebarContent aria-label={i18n.t("shell.mainNavigation")}>
        {isOrganization ? (
          <>
            <SidebarGroup>
              <BackItem path={back} />
            </SidebarGroup>
            <SidebarGroup label={i18n.t("shell.organization")}>{pagesOf("organization")}</SidebarGroup>
          </>
        ) : current === undefined ? (
          <SidebarGroup>{pagesOf("main")}</SidebarGroup>
        ) : (
          <SidebarGroup label={i18n.pick(current.name)} data-product={current.slug}>
            {current.navigation.flatMap((entry) => navigationItemsOf(entry, pathname, i18n.pick))}
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

/**
 * The last path the user was on outside the organization's area, `/` if
 * none: where the sidebar's back link leads. Kept while the shell stays
 * mounted.
 */
function useLastPathOutsideOrganization(pathname: string, isOrganization: boolean): string {
  const [last, setLast] = useState(isOrganization ? "/" : pathname);
  // Updated while rendering, so the link is right on the first page inside the organization.
  if (!isOrganization && last !== pathname) setLast(pathname);
  return last;
}

/** "Back to Notes" or "Back to Home": leaves the organization's area for `path`. */
function BackItem({ path }: { path: string }) {
  const { i18n, loaded, unavailable } = useHost();
  const slug = path.split("/")[1];
  const product = [...loaded, ...unavailable].find((entry) => entry.product.slug === slug)?.product;
  const name = product ? i18n.pick(product.name) : i18n.t("shell.home");
  return (
    <SidebarItem asChild icon={<ArrowLeft />}>
      <Link to={path}>{i18n.t("shell.backTo", { name })}</Link>
    </SidebarItem>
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
