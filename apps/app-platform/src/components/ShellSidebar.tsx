import {
  NavigationIcon,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarStack,
  useInAppShellDrawer,
} from "@fundusstack/ui";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import type { HostModule } from "../interfaces/hostState.ts";
import { useHost } from "../providers/HostProvider.tsx";
import { hostNavigationOf, sectionsOf } from "../router/hostNavigationOf.ts";
import type { HostPageNavigation } from "../router/hostPages.tsx";
import { useFocusedProduct } from "../providers/ProductFocusProvider.tsx";
import {
  currentPathOf,
  isActivePath,
  ORGANIZATION_PATH,
  useModuleNavigation,
  useOpenModules,
} from "../hooks/useCurrentModule.ts";

/**
 * The sidebar, for what the top bar has selected: for a product the
 * switcher focused, that module's navigation (its enabled plugins of
 * `platform.navigation.items`), in the organization's area a link back to where the user came from
 * and the organization's pages by section, elsewhere ("All products") the overview
 * and the navigation of every module the user can open, one group each.
 */
export function ShellSidebar() {
  const { i18n, session } = useHost();
  const open = useOpenModules();
  const navigationOf = useModuleNavigation();
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useFocusedProduct();
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const back = useLastPathOutsideOrganization(pathname, isOrganization);
  // The mobile drawer has a title and a close button instead of the way back.
  const inDrawer = useInAppShellDrawer();
  const products = current === undefined ? open : [current];
  // Only the most specific entry is current, even where one entry's path lies below another's.
  const currentPath = currentPathOf(pathname, [
    ...hostNavigationOf(isOrganization ? "organization" : "main", session.permissions).map(
      (entry) => entry.path,
    ),
    ...(isOrganization
      ? []
      : products.flatMap((product) => navigationOf(product.slug).map((entry) => entry.path))),
  ]);
  const itemOf = (entry: HostPageNavigation) => (
    <NavigationItem
      key={entry.id}
      path={entry.path}
      icon={entry.icon}
      label={entry.label(i18n)}
      active={entry.path === currentPath}
    />
  );
  return (
    <Sidebar>
      <SidebarContent aria-label={i18n.t("shell.mainNavigation")}>
        {/* The organization's area lies one level deeper: it slides in over the products, and back out. */}
        <SidebarStack level={isOrganization ? 1 : 0}>
          {isOrganization ? (
            // The way back belongs to the organization's pages: closer to them and to the top.
            <div className="-mt-1 flex flex-col gap-2">
              {!inDrawer && (
                <SidebarGroup>
                  <BackItem path={back} />
                </SidebarGroup>
              )}
              {sectionsOf(hostNavigationOf("organization", session.permissions)).map(
                ({ section, entries }) => (
                  <SidebarGroup
                    key={section ?? "other"}
                    label={i18n.t(section === undefined ? "shell.organization" : `shell.sections.${section}`)}
                  >
                    {entries.map(itemOf)}
                  </SidebarGroup>
                ),
              )}
            </div>
          ) : current === undefined ? (
            <>
              <SidebarGroup>{hostNavigationOf("main", session.permissions).map(itemOf)}</SidebarGroup>
              {products.map((product) => (
                <ProductGroup key={product.slug} product={product} currentPath={currentPath} />
              ))}
            </>
          ) : (
            <ProductGroup product={current} currentPath={currentPath} />
          )}
        </SidebarStack>
      </SidebarContent>
    </Sidebar>
  );
}

/** A module's navigation under its name. */
function ProductGroup({ product, currentPath }: { product: HostModule; currentPath: string | undefined }) {
  const { i18n } = useHost();
  const navigation = useModuleNavigation()(product.slug);
  return (
    <SidebarGroup label={product.name} data-product={product.slug}>
      {navigation.map((entry) => (
        <NavigationItem
          key={entry.key}
          path={entry.path}
          icon={entry.icon}
          label={i18n.pick(entry.label)}
          active={entry.path === currentPath}
        />
      ))}
    </SidebarGroup>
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

/** "Back to Notes" or "Back to the overview": leaves the organization's area for `path`. */
function BackItem({ path }: { path: string }) {
  const { i18n, modules } = useHost();
  const slug = path.split("/")[1];
  const product = modules.find((state) => state.module.slug === slug)?.module;
  return (
    <SidebarItem asChild icon={<ArrowLeft />}>
      <Link to={path}>
        {product ? i18n.t("shell.backTo", { name: product.name }) : i18n.t("shell.backToOverview")}
      </Link>
    </SidebarItem>
  );
}

function NavigationItem({
  path,
  icon,
  label,
  active,
}: {
  path: string;
  icon: string;
  label: string;
  active: boolean;
}) {
  return (
    <SidebarItem asChild isActive={active} icon={<NavigationIcon name={icon} />}>
      {/* Current only where the sidebar says so, not wherever the path is an ancestor of the page. */}
      <Link to={path} activeOptions={{ exact: true }}>
        {label}
      </Link>
    </SidebarItem>
  );
}
