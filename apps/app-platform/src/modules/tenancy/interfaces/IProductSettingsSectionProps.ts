import type { platformOrganizationSettingsSections, IUsePluginResult } from "@fundusstack/module-sdk";

/** Props of `ProductSettingsSection`. */
export interface IProductSettingsSectionProps {
  /** The section of a product, a plugin of `platform.organization-settings.sections`. */
  readonly section: IUsePluginResult<typeof platformOrganizationSettingsSections>[number];
}
