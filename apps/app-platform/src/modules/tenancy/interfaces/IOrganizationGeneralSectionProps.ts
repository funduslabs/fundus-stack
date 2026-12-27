import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

/** The props of `OrganizationGeneralSection`. */
export interface IOrganizationGeneralSectionProps {
  /** What the form shows. */
  readonly draft: IOrganizationSettingsDraft;
  /** The host the members sign in at, which only the operator changes. */
  readonly host: string;
  /** The domain the organization shares with others, if any. */
  readonly baseDomain: string | undefined;
  /** Whether the name, trimmed, is empty. */
  readonly isNameMissing: boolean;
  /** Whether the user may change the settings; else the fields are read-only. */
  readonly canEdit: boolean;
  /** Takes the changed draft. */
  readonly onChange: (draft: IOrganizationSettingsDraft) => void;
}
