import { Field, PageSection, Switch } from "@fundusstack/ui";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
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
  const t = useTenancyText();
  function handleMfaChange(isChecked: boolean): void {
    onChange({ ...draft, isMfaRequired: isChecked });
  }
  return (
    <PageSection layout="split" title={t("securityTitle")} description={t("securityDescription")}>
      <Field
        label={t("mfaRequiredLabel")}
        description={t("mfaRequiredDescription")}
        orientation="horizontal"
        controlPlacement="end"
        disabled={!canEdit}
      >
        <Switch checked={draft.isMfaRequired} onCheckedChange={handleMfaChange} />
      </Field>
    </PageSection>
  );
}
