import { SidebarGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useModuleNavigation } from "../hooks/useModuleNavigation.ts";
import type { ISidebarProductGroupProps } from "../interfaces/ISidebarProductGroupProps.ts";
import { SidebarNavigationItem } from "./SidebarNavigationItem.tsx";

/**
 * A module's navigation under its name.
 *
 * @param props See {@link ISidebarProductGroupProps}.
 * @returns The group.
 */
export function SidebarProductGroup({ product, currentPath }: ISidebarProductGroupProps): JSX.Element {
  const { i18n } = useHost();
  const navigation = useModuleNavigation()(product.slug);
  return (
    <SidebarGroup label={product.name} data-product={product.slug}>
      {navigation.map((entry) => (
        <SidebarNavigationItem
          key={entry.key}
          path={entry.path}
          icon={entry.icon}
          label={i18n.pick(entry.label)}
          isActive={entry.path === currentPath}
        />
      ))}
    </SidebarGroup>
  );
}
