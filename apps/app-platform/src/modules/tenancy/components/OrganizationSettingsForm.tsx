import { Alert } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationSettingsFormProps } from "../interfaces/IOrganizationSettingsFormProps.ts";
import { OrganizationGeneralSection } from "./OrganizationGeneralSection.tsx";
import { OrganizationLogoSection } from "./OrganizationLogoSection.tsx";
import { OrganizationSaveBar } from "./OrganizationSaveBar.tsx";
import { OrganizationSecuritySection } from "./OrganizationSecuritySection.tsx";
import { useOrganizationSettingsForm } from "../hooks/useOrganizationSettingsForm.ts";

/**
 * The form of the organisation's settings; read-only without
 * `platform.manage_organization`, which also takes its save bar away.
 *
 * @param props The organisation as read.
 * @returns The form.
 */
export function OrganizationSettingsForm({ organization }: IOrganizationSettingsFormProps): JSX.Element {
  const { session } = useHost();
  const t = useTenancyText();
  const canEdit = session.permissions.includes(PLATFORM_PERMISSIONS.manageOrganization);
  const form = useOrganizationSettingsForm(organization);
  const formId = useId();
  return (
    <form id={formId} onSubmit={form.submit} noValidate>
      {!canEdit && (
        <Alert tone="info" className="mb-6">
          {t("readOnly")}
        </Alert>
      )}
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
      {canEdit && <OrganizationSaveBar form={form} formId={formId} />}
    </form>
  );
}
