import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IOrganizationSecuritySectionProps } from "../interfaces/IOrganizationSecuritySectionProps.ts";
import { BreakGlassMissingAlert } from "./BreakGlassMissingAlert.tsx";
import { SecuritySwitch } from "./SecuritySwitch.tsx";
import { OrganizationSettingsSection } from "./OrganizationSettingsSection.tsx";

/**
 * How members sign in: whether single sign-on is enforced, whether its
 * first sign-in creates an account, and whether everyone who signs in with
 * an email code needs an authenticator app. Enforcing single sign-on
 * without an active break-glass user shows a warning, and a refusal of the
 * platform shows at its switch.
 *
 * @param props The draft and what takes a change.
 * @returns The section.
 */
export function OrganizationSecuritySection({
  draft,
  canEdit,
  isBreakGlassMissing,
  ssoRefusal,
  onChange,
}: IOrganizationSecuritySectionProps): JSX.Element {
  const t = useTenancyText();
  return (
    <OrganizationSettingsSection slug="sign-in" description={t("securityDescription")}>
      <div className="flex flex-col gap-5">
        <SecuritySwitch
          label={t("ssoEnforcedLabel")}
          description={t("ssoEnforcedDescription")}
          error={ssoRefusal}
          isChecked={draft.isSsoEnforced}
          canEdit={canEdit}
          onChange={(isChecked) => onChange({ ...draft, isSsoEnforced: isChecked })}
        />
        {isBreakGlassMissing && <BreakGlassMissingAlert />}
        <SecuritySwitch
          label={t("justInTimeLabel")}
          description={t("justInTimeDescription")}
          isChecked={draft.isJustInTimeProvisioningEnabled}
          canEdit={canEdit}
          onChange={(isChecked) => onChange({ ...draft, isJustInTimeProvisioningEnabled: isChecked })}
        />
        <SecuritySwitch
          label={t("mfaRequiredLabel")}
          description={t("mfaRequiredDescription")}
          isChecked={draft.isMfaRequired}
          canEdit={canEdit}
          onChange={(isChecked) => onChange({ ...draft, isMfaRequired: isChecked })}
        />
      </div>
    </OrganizationSettingsSection>
  );
}
