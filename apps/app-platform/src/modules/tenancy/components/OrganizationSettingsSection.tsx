import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { SETTINGS_SECTION_CLASSES } from "../constants/SETTINGS_SECTION_CLASSES.ts";
import type { IOrganizationSettingsSectionProps } from "../interfaces/IOrganizationSettingsSectionProps.ts";

/**
 * A section of the organization's settings, with the title of its entry in the sidebar.
 *
 * @param props The section and its settings.
 * @returns The section.
 */
export function OrganizationSettingsSection({
  slug,
  description,
  children,
}: IOrganizationSettingsSectionProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <PageSection
      layout="split"
      title={i18n.fixed(`organization.sections.${slug}`)}
      description={description}
      data-settings-section={slug}
      className={SETTINGS_SECTION_CLASSES}
    >
      {children}
    </PageSection>
  );
}
