import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarStack,
  useInAppShellDrawer,
} from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import type { JSX } from "react";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import { useCurrentSidebarPath } from "../hooks/useCurrentSidebarPath.ts";
import { useExpandedSettings } from "../hooks/useExpandedSettings.ts";
import { useFocusedProduct } from "../hooks/useFocusedProduct.ts";
import { useHost } from "../hooks/useHost.ts";
import { useLastPathOutsideOrganization } from "../hooks/useLastPathOutsideOrganization.ts";
import { useOpenModules } from "../hooks/useOpenModules.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { SidebarDocumentationItem } from "./SidebarDocumentationItem.tsx";
import { SidebarOrganizationArea } from "./SidebarOrganizationArea.tsx";
import { SidebarProducts } from "./SidebarProducts.tsx";

/**
 * The sidebar, for what the top bar has selected: for a product the
 * switcher focused, that module's navigation (its enabled plugins of
 * `platform.navigation.items`), in the organization's area a link back to where the user came from
 * and the organization's pages by section, elsewhere ("All products") the overview
 * and the navigation of every module the user can open, one group each. The link to the
 * documentation stays at the bottom in all of them.
 *
 * @returns The sidebar.
 */
export function ShellSidebar(): JSX.Element {
  const { i18n } = useHost();
  const open = useOpenModules();
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useFocusedProduct();
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const back = useLastPathOutsideOrganization(pathname, isOrganization);
  // The mobile drawer has a title and a close button instead of the way back.
  const isInDrawer = useInAppShellDrawer();
  // Once opened, the sub-items stay, also on other pages; kept here, they outlast the organization's area.
  const expandedPaths = useExpandedSettings(pathname);
  const products = current === undefined ? open : [current];
  const currentPath = useCurrentSidebarPath(pathname, isOrganization ? undefined : products);
  return (
    <Sidebar>
      <SidebarContent aria-label={i18n.t("shell.mainNavigation")}>
        {/* The organization's area lies one level deeper: it slides in over the products, and back out. */}
        <SidebarStack level={isOrganization ? 1 : 0}>
          {isOrganization ? (
            <SidebarOrganizationArea
              back={back}
              isInDrawer={isInDrawer}
              currentPath={currentPath}
              expandedPaths={expandedPaths}
            />
          ) : (
            <SidebarProducts focused={current} products={products} currentPath={currentPath} />
          )}
        </SidebarStack>
      </SidebarContent>
      <SidebarFooter>
        <SidebarDocumentationItem />
      </SidebarFooter>
    </Sidebar>
  );
}
