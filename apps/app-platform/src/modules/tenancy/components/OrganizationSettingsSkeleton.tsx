import { FieldSkeleton, ListSkeleton, Skeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { OrganizationSettingsSection } from "./OrganizationSettingsSection.tsx";
import { SecuritySwitchSkeleton } from "./SecuritySwitchSkeleton.tsx";

/**
 * The sections of the organization's settings while the organization is read.
 *
 * @returns The sections with placeholders for their controls.
 */
export function OrganizationSettingsSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useTenancyText();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <OrganizationSettingsSection slug="general" description={t.fixed("generalDescription")}>
        <div className="flex flex-col gap-5">
          <FieldSkeleton label={t.fixed("nameLabel")} />
          <FieldSkeleton label={t.fixed("addressLabel")} description={t.fixed("addressDescription")} />
          <div className="flex flex-col gap-4">
            <span className="text-base font-medium text-fg">{t.fixed("defaultLocaleLabel")}</span>
            <ListSkeleton count={2} className="gap-3" />
          </div>
        </div>
      </OrganizationSettingsSection>
      <OrganizationSettingsSection slug="logo" description={t.fixed("logoDescription")}>
        <Skeleton className="h-10 w-40" />
      </OrganizationSettingsSection>
      <OrganizationSettingsSection slug="sign-in" description={t.fixed("securityDescription")}>
        <div className="flex flex-col gap-5">
          <SecuritySwitchSkeleton
            label={t.fixed("ssoEnforcedLabel")}
            description={t.fixed("ssoEnforcedDescription")}
          />
          <SecuritySwitchSkeleton
            label={t.fixed("justInTimeLabel")}
            description={t.fixed("justInTimeDescription")}
          />
          <SecuritySwitchSkeleton
            label={t.fixed("mfaRequiredLabel")}
            description={t.fixed("mfaRequiredDescription")}
          />
        </div>
      </OrganizationSettingsSection>
    </SkeletonGroup>
  );
}
