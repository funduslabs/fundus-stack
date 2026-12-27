import type { IOrganizationSettingsForm } from "./IOrganizationSettingsForm.ts";

/** Props of `OrganizationSaveBar`. */
export interface IOrganizationSaveBarProps {
  /** The state of the form. */
  readonly form: IOrganizationSettingsForm;
  /** The `id` of the form's element. */
  readonly formId: string;
}
