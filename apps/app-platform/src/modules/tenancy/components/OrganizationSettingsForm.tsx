import { Form, Alert } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationSettingsFormProps } from "../interfaces/IOrganizationSettingsFormProps.ts";
import { OrganizationSaveBar } from "./OrganizationSaveBar.tsx";
import { OrganizationSettingsSections } from "./OrganizationSettingsSections.tsx";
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
    <Form ref={form.element} id={formId} onSubmit={form.submit}>
      {!canEdit && (
        <Alert tone="info" className="mb-6">
          {t.fixed("readOnly")}
        </Alert>
      )}
      <OrganizationSettingsSections organization={organization} form={form} canEdit={canEdit} />
      {canEdit && <OrganizationSaveBar form={form} formId={formId} />}
    </Form>
  );
}
