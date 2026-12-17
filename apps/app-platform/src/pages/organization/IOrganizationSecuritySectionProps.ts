import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

/** The props of `OrganizationSecuritySection`. */
export interface IOrganizationSecuritySectionProps {
  /** What the form shows. */
  readonly draft: IOrganizationSettingsDraft;
  /** Whether the user may change the settings; else the fields are read-only. */
  readonly canEdit: boolean;
  /** Takes the changed draft. */
  readonly onChange: (draft: IOrganizationSettingsDraft) => void;
}
