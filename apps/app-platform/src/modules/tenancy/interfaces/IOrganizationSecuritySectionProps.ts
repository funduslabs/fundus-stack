import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

/** The props of `OrganizationSecuritySection`. */
export interface IOrganizationSecuritySectionProps {
  /** What the form shows. */
  readonly draft: IOrganizationSettingsDraft;
  /** Whether the user may change the settings; else the fields are read-only. */
  readonly canEdit: boolean;
  /** Whether enforcing single sign-on is chosen while no active break-glass user exists. */
  readonly isBreakGlassMissing: boolean;
  /** Why the platform refused to enforce single sign-on, shown at its switch. */
  readonly ssoRefusal: string | undefined;
  /** Takes the changed draft. */
  readonly onChange: (draft: IOrganizationSettingsDraft) => void;
}
