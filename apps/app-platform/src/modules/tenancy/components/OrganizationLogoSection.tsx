import { Text } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { OrganizationLogo } from "../../../components/OrganizationLogo.tsx";
import { useOrganizationLogo } from "../../../hooks/useOrganizationLogo.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IOrganizationLogoSectionProps } from "../interfaces/IOrganizationLogoSectionProps.ts";
import { CurrentLogo } from "./CurrentLogo.tsx";
import { LogoChooser } from "./LogoChooser.tsx";
import { OrganizationSettingsSection } from "./OrganizationSettingsSection.tsx";

/**
 * The organisation's logo as the navigation shows it, and for who may change
 * it the buttons to upload, change and remove it. It is saved on its own, not
 * with the form around it.
 *
 * @param props Whether the user may change it.
 * @returns The section.
 */
export function OrganizationLogoSection({ canEdit }: IOrganizationLogoSectionProps): JSX.Element {
  const t = useTenancyText();
  const logo = useOrganizationLogo();
  const hasLogo = typeof logo.data?.data.attributes.image === "string";
  const canUpload = canEdit && logo.isSuccess;
  return (
    <OrganizationSettingsSection slug="logo" description={t.fixed("logoDescription")}>
      <div className="flex flex-col items-start gap-4">
        {canUpload && <LogoChooser hasLogo={hasLogo} />}
        {!canUpload && hasLogo && <CurrentLogo />}
        {!canUpload && !hasLogo && (
          <div className="flex min-h-10 max-w-full flex-wrap items-center gap-3">
            <OrganizationLogo size="xl" />
            {logo.isSuccess && <Text tone="muted">{t.fixed("logoMissing")}</Text>}
          </div>
        )}
      </div>
    </OrganizationSettingsSection>
  );
}
