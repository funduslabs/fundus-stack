import { Field, PageSection, Switch } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationSecuritySectionProps } from "../interfaces/IOrganizationSecuritySectionProps.ts";

/**
 * Whether everyone who signs in with an email code needs an
 * authenticator app.
 *
 * @param props The draft and what takes a change.
 * @returns The section.
 */
export function OrganizationSecuritySection({
  draft,
  canEdit,
  onChange,
}: IOrganizationSecuritySectionProps): JSX.Element {
  const { i18n } = useHost();
  function handleMfaChange(isChecked: boolean): void {
    onChange({ ...draft, isMfaRequired: isChecked });
  }
  return (
    <PageSection
      layout="split"
      title={i18n.t("organization.security")}
      description={i18n.t("organization.securityDescription")}
    >
      <Field
        label={i18n.t("organization.mfaRequired")}
        description={i18n.t("organization.mfaRequiredDescription")}
        orientation="horizontal"
        controlPlacement="end"
        disabled={!canEdit}
      >
        <Switch checked={draft.isMfaRequired} onCheckedChange={handleMfaChange} />
      </Field>
    </PageSection>
  );
}
