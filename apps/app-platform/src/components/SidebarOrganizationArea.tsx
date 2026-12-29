import { SidebarGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOrganizationNavigation } from "../hooks/useOrganizationNavigation.ts";
import type { ISidebarOrganizationAreaProps } from "../interfaces/ISidebarOrganizationAreaProps.ts";
import { sectionsOf } from "../services/sectionsOf.ts";
import { SidebarBackItem } from "./SidebarBackItem.tsx";
import { SidebarHostItem } from "./SidebarHostItem.tsx";

/**
 * The sidebar in the organization's area: a link back to where the user
 * came from and the organization's pages by section.
 *
 * @param props See {@link ISidebarOrganizationAreaProps}.
 * @returns The groups of the area.
 */
export function SidebarOrganizationArea({
  back,
  isInDrawer,
  currentPath,
  expandedPaths,
}: ISidebarOrganizationAreaProps): JSX.Element {
  const { i18n } = useHost();
  const pages = useOrganizationNavigation();
  return (
    // The way back belongs to the organization's pages: closer to them and to the top.
    <div className="-mt-1 flex flex-col gap-2">
      {!isInDrawer && (
        <SidebarGroup>
          <SidebarBackItem path={back} />
        </SidebarGroup>
      )}
      {sectionsOf(pages).map(({ section, entries }) => (
        <SidebarGroup
          key={section ?? "other"}
          label={i18n.fixed(section === undefined ? "shell.organization" : `shell.sections.${section}`)}
        >
          {entries.map((entry) => (
            <SidebarHostItem
              key={entry.id}
              entry={entry}
              currentPath={currentPath}
              isExpanded={expandedPaths.includes(entry.path)}
            />
          ))}
        </SidebarGroup>
      ))}
    </div>
  );
}
