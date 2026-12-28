import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { ORGANIZATION_SETTINGS_PATH } from "../../../constants/ORGANIZATION_SETTINGS_PATH.ts";
import { useSettingsScroll } from "../hooks/useSettingsScroll.ts";
import type { IOrganizationSettingsSectionsProps } from "../interfaces/IOrganizationSettingsSectionsProps.ts";
import { OrganizationGeneralSection } from "./OrganizationGeneralSection.tsx";
import { OrganizationLogoSection } from "./OrganizationLogoSection.tsx";
import { OrganizationSecuritySection } from "./OrganizationSecuritySection.tsx";

/**
 * The sections of the organization's settings below each other. The address follows the
 * section in view, and an address with a section scrolls to it.
 *
 * @param props The organization, the form and whether the user may change it.
 * @returns The sections.
 */
export function OrganizationSettingsSections({
  organization,
  form,
  canEdit,
}: IOrganizationSettingsSectionsProps): JSX.Element {
  const { section } = useParams({ strict: false });
  const list = useSettingsScroll(ORGANIZATION_SETTINGS_PATH, section);
  return (
    <div ref={list}>
      <OrganizationGeneralSection
        draft={form.draft}
        host={organization.data.attributes.host}
        baseDomain={organization.data.attributes.baseDomain}
        isNameMissing={form.isNameMissing}
        canEdit={canEdit}
        onChange={form.change}
      />
      <OrganizationLogoSection canEdit={canEdit} />
      <OrganizationSecuritySection
        draft={form.draft}
        canEdit={canEdit}
        isBreakGlassMissing={form.isBreakGlassMissing}
        ssoRefusal={form.ssoRefusal}
        onChange={form.change}
      />
    </div>
  );
}
