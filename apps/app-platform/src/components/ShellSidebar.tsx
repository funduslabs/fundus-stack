import {
  Sidebar,
  SidebarContent,
  SidebarStack,
  useInAppShellDrawer,
} from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import type { JSX } from "react";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import { useFocusedProduct } from "../hooks/useFocusedProduct.ts";
import { useHost } from "../hooks/useHost.ts";
import { useLastPathOutsideOrganization } from "../hooks/useLastPathOutsideOrganization.ts";
import { useModuleNavigation } from "../hooks/useModuleNavigation.ts";
import { useOpenModules } from "../hooks/useOpenModules.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
import { currentPathOf } from "../services/currentPathOf.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { SidebarOrganizationArea } from "./SidebarOrganizationArea.tsx";
import { SidebarProducts } from "./SidebarProducts.tsx";

/**
 * The sidebar, for what the top bar has selected: for a product the
 * switcher focused, that module's navigation (its enabled plugins of
 * `platform.navigation.items`), in the organization's area a link back to where the user came from
 * and the organization's pages by section, elsewhere ("All products") the overview
 * and the navigation of every module the user can open, one group each.
 *
 * @returns The sidebar.
 */
export function ShellSidebar(): JSX.Element {
  const { i18n, session } = useHost();
  const open = useOpenModules();
  const navigationOf = useModuleNavigation();
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useFocusedProduct();
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const back = useLastPathOutsideOrganization(pathname, isOrganization);
  // The mobile drawer has a title and a close button instead of the way back.
  const isInDrawer = useInAppShellDrawer();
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
  return (
    <Sidebar>
      <SidebarContent aria-label={i18n.t("shell.mainNavigation")}>
        {/* The organization's area lies one level deeper: it slides in over the products, and back out. */}
        <SidebarStack level={isOrganization ? 1 : 0}>
          {isOrganization ? (
            <SidebarOrganizationArea back={back} isInDrawer={isInDrawer} currentPath={currentPath} />
          ) : (
            <SidebarProducts focused={current} products={products} currentPath={currentPath} />
          )}
        </SidebarStack>
      </SidebarContent>
    </Sidebar>
  );
}
