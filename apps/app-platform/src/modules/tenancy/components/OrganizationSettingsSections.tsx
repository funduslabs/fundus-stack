import { platformOrganizationSettingsSections, usePlugin } from "@fundusstack/module-sdk";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The sections of the plugins of `platform.organization-settings.sections`
 * below the organisation's own settings, each under its title, or nothing
 * without one.
 *
 * @returns The sections, or `null`.
 */
export function OrganizationSettingsSections(): JSX.Element | null {
  const { language } = useHost().i18n;
  const sections = usePlugin(platformOrganizationSettingsSections);
  if (sections.length === 0) return null;
  return (
    <div className="mt-8 flex flex-col gap-8" data-extension-point={platformOrganizationSettingsSections.id}>
      {sections.map(({ key, meta, Component }) => (
        <section key={key} aria-label={meta.title[language]} className="flex flex-col gap-4">
          <h2 className="text-md font-medium">{meta.title[language]}</h2>
          <Component />
        </section>
      ))}
    </div>
  );
}
