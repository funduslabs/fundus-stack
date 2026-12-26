import { SidebarGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ISidebarProductsProps } from "../interfaces/ISidebarProductsProps.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
import { SidebarHostItem } from "./SidebarHostItem.tsx";
import { SidebarProductGroup } from "./SidebarProductGroup.tsx";

/**
 * The sidebar outside the organization's area: the navigation of the
 * product the switcher focused, else ("All products") the overview and
 * the navigation of every module the user can open, one group each.
 *
 * @param props See {@link ISidebarProductsProps}.
 * @returns The groups.
 */
export function SidebarProducts({ focused, products, currentPath }: ISidebarProductsProps): JSX.Element {
  const { session } = useHost();
  if (focused !== undefined) return <SidebarProductGroup product={focused} currentPath={currentPath} />;
  return (
    <>
      <SidebarGroup>
        {hostNavigationOf("main", session.permissions).map((entry) => (
          <SidebarHostItem key={entry.id} entry={entry} currentPath={currentPath} />
        ))}
      </SidebarGroup>
      {products.map((product) => (
        <SidebarProductGroup key={product.slug} product={product} currentPath={currentPath} />
      ))}
    </>
  );
}
