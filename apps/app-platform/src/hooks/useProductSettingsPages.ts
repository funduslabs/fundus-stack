import { platformOrganizationSettingsSections, usePlugin } from "@fundusstack/module-sdk";
import { PRODUCT_SETTINGS_PATH } from "../constants/PRODUCT_SETTINGS_PATH.ts";
import type { IProductSettingsPage } from "../interfaces/IProductSettingsPage.ts";

/**
 * The products with settings for the whole organization that the user may
 * see: one page for each module with an enabled plugin of
 * `platform.organization-settings.sections`.
 *
 * @returns The pages, in the order of the plugins.
 */
export function useProductSettingsPages(): readonly IProductSettingsPage[] {
  const sections = usePlugin(platformOrganizationSettingsSections);
  const names = new Map(sections.map(({ module }) => [module.slug, module.name]));
  return [...names].map(([slug, name]) => ({ slug, name, path: `${PRODUCT_SETTINGS_PATH}/${slug}` }));
}
