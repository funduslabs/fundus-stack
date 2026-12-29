import type { ReactNode } from "react";
import type { ORGANIZATION_SETTINGS_SECTIONS } from "../../../constants/ORGANIZATION_SETTINGS_SECTIONS.ts";

/** Props of `OrganizationSettingsSection`. */
export interface IOrganizationSettingsSectionProps {
  /** The slug of the section, by which the sidebar leads to it. */
  readonly slug: (typeof ORGANIZATION_SETTINGS_SECTIONS)[number];
  /** The line below its title. */
  readonly description: ReactNode;
  /** The settings. */
  readonly children: ReactNode;
}
