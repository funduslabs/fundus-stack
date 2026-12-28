import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "./IOrganizationAttributes.ts";
import type { IOrganizationSettingsForm } from "./IOrganizationSettingsForm.ts";

/** Props of `OrganizationSettingsSections`. */
export interface IOrganizationSettingsSectionsProps {
  /** The organisation as read, with its `ETag`. */
  readonly organization: IReadDocument<IOrganizationAttributes>;
  /** The state of the form. */
  readonly form: IOrganizationSettingsForm;
  /** Whether the user may change the settings. */
  readonly canEdit: boolean;
}
