import type { IHostNavigationChildren } from "../interfaces/IHostNavigationChildren.ts";
import type { ISettingsSubPage } from "../interfaces/ISettingsSubPage.ts";
import { useOrganizationSettingsPages } from "./useOrganizationSettingsPages.ts";
import { useProductSettingsPages } from "./useProductSettingsPages.ts";

/**
 * The sub-items of the sidebar's entries with settings.
 *
 * @returns The sub-items of each such entry.
 */
export function useSettingsSubPages(): Readonly<
  Record<IHostNavigationChildren, readonly ISettingsSubPage[]>
> {
  return { organizationSettings: useOrganizationSettingsPages(), productSettings: useProductSettingsPages() };
}
