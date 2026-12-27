import { SidebarGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useProductSettingsPages } from "../hooks/useProductSettingsPages.ts";
import type { ISidebarOrganizationAreaProps } from "../interfaces/ISidebarOrganizationAreaProps.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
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
  isExpanded,
}: ISidebarOrganizationAreaProps): JSX.Element {
  const { i18n, session } = useHost();
  const hasProductSettings = useProductSettingsPages().length > 0;
  const pages = hostNavigationOf("organization", session.permissions, hasProductSettings);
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
          label={i18n.t(section === undefined ? "shell.organization" : `shell.sections.${section}`)}
        >
          {entries.map((entry) => (
            <SidebarHostItem key={entry.id} entry={entry} currentPath={currentPath} isExpanded={isExpanded} />
          ))}
        </SidebarGroup>
      ))}
    </div>
  );
}
