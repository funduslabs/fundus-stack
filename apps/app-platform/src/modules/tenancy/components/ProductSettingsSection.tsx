import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { SETTINGS_SECTION_CLASSES } from "../constants/SETTINGS_SECTION_CLASSES.ts";
import type { IProductSettingsSectionProps } from "../interfaces/IProductSettingsSectionProps.ts";

/**
 * A section with settings of a product, in the look of the organization's
 * own settings: its title and description on the left, the settings on the right.
 *
 * @param props The section.
 * @returns The section.
 */
export function ProductSettingsSection({ section }: IProductSettingsSectionProps): JSX.Element {
  const { language } = useHost().i18n;
  const title = section.meta.title[language];
  return (
    <PageSection
      layout="split"
      title={title}
      description={section.meta.description?.[language]}
      aria-label={title}
      data-settings-section={section.module.slug}
      className={SETTINGS_SECTION_CLASSES}
    >
      <section.Component />
    </PageSection>
  );
}
