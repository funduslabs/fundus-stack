import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
import { useHost } from "./useHost.ts";
import { useOrganizationPluginPages } from "./useOrganizationPluginPages.ts";
import { useProductSettingsPages } from "./useProductSettingsPages.ts";

/**
 * The entries of the organization's pages the user may see: those of the
 * host, then the pages of modules in the section "Platform".
 *
 * @returns The entries.
 */
export function useOrganizationNavigation(): readonly IHostNavigationEntry[] {
  const { permissions } = useHost().session;
  const hasProductSettings = useProductSettingsPages().length > 0;
  const ofModules = useOrganizationPluginPages().map(
    ({ key, label, icon, path, count }): IHostNavigationEntry => ({
      id: key,
      group: "organization",
      section: "platform",
      path,
      icon,
      label,
      ...(count === undefined ? {} : { count }),
    }),
  );
  return [...hostNavigationOf("organization", permissions, hasProductSettings), ...ofModules];
}
