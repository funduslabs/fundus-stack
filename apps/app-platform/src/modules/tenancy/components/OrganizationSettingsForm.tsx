import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationSettingsFormProps } from "../interfaces/IOrganizationSettingsFormProps.ts";
import { OrganizationGeneralSection } from "./OrganizationGeneralSection.tsx";
import { OrganizationLogoSection } from "./OrganizationLogoSection.tsx";
import { OrganizationSecuritySection } from "./OrganizationSecuritySection.tsx";
import { useOrganizationSettingsForm } from "../hooks/useOrganizationSettingsForm.ts";

/**
 * The form of the organisation's settings; read-only without
 * `platform.manage_organization`, which also hides its save button.
 *
 * @param props The organisation as read.
 * @returns The form.
 */
export function OrganizationSettingsForm({ organization }: IOrganizationSettingsFormProps): JSX.Element {
  const { session } = useHost();
  const t = useTenancyText();
  const canEdit = session.permissions.includes(PLATFORM_PERMISSIONS.manageOrganization);
  const form = useOrganizationSettingsForm(organization);
  return (
    <form onSubmit={form.submit} noValidate>
      {!canEdit && (
        <Alert tone="info" className="mb-6">
          {t("readOnly")}
        </Alert>
      )}
      <OrganizationGeneralSection
        draft={form.draft}
        host={organization.data.attributes.host}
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
      {canEdit && (
        <div className="flex justify-end gap-2">
          <Button type="submit" variant="primary" disabled={!form.canSave}>
            {t("save")}
          </Button>
        </div>
      )}
    </form>
  );
}
