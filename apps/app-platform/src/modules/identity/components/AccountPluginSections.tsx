import { platformAccountSections, usePlugin } from "@fundusstack/module-sdk";
import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The sections of the plugins of `platform.account.sections` on the profile,
 * each under its title and description.
 *
 * @returns The sections, side by side with those of the host.
 */
export function AccountPluginSections(): JSX.Element {
  const sections = usePlugin(platformAccountSections);
  const { language } = useHost().i18n;
  return (
    <>
      {sections.map(({ key, meta, Component }) => (
        <PageSection
          key={key}
          data-extension-point={platformAccountSections.id}
          title={meta.title[language]}
          description={meta.description?.[language]}
          aria-label={meta.title[language]}
        >
          <Component />
        </PageSection>
      ))}
    </>
  );
}
