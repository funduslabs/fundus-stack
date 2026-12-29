import { ORGANIZATION_SETTINGS_PATH } from "../constants/ORGANIZATION_SETTINGS_PATH.ts";
import { ORGANIZATION_SETTINGS_SECTIONS } from "../constants/ORGANIZATION_SETTINGS_SECTIONS.ts";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";
import type { ISettingsSubPage } from "../interfaces/ISettingsSubPage.ts";
import { useHost } from "./useHost.ts";

/**
 * The sections of the organization's settings, for who has their page in the sidebar.
 *
 * @returns The sections, in the order of the page.
 */
export function useOrganizationSettingsPages(): readonly ISettingsSubPage[] {
  const { i18n, session } = useHost();
  if (!session.permissions.includes(PLATFORM_PERMISSIONS.manageOrganization)) return [];
  return ORGANIZATION_SETTINGS_SECTIONS.map((slug) => ({
    slug,
    name: i18n.t(`organization.sections.${slug}`),
    path: `${ORGANIZATION_SETTINGS_PATH}/${slug}`,
  }));
}
