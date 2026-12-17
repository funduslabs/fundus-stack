import { Alert, Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationSettingsFormProps } from "../interfaces/IOrganizationSettingsFormProps.ts";
import { OrganizationGeneralSection } from "./OrganizationGeneralSection.tsx";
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
  const { i18n, session } = useHost();
  const canEdit = session.permissions.includes(PLATFORM_PERMISSIONS.manageOrganization);
  const form = useOrganizationSettingsForm(organization);
  return (
    <form onSubmit={form.submit} noValidate>
      {!canEdit && (
        <Alert tone="info" className="mb-6">
          {i18n.t("organization.readOnly")}
        </Alert>
      )}
      <OrganizationGeneralSection
        draft={form.draft}
        host={organization.data.attributes.host}
        isNameMissing={form.isNameMissing}
        canEdit={canEdit}
        onChange={form.change}
      />
      <OrganizationSecuritySection draft={form.draft} canEdit={canEdit} onChange={form.change} />
      {canEdit && (
        <div className="flex justify-end gap-2">
          <Button type="submit" variant="primary" disabled={!form.canSave}>
            {i18n.t("organization.save")}
          </Button>
        </div>
      )}
    </form>
  );
}
