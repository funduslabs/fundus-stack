import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IOrganizationAttributes } from "./IOrganizationAttributes.ts";

/** The props of `OrganizationSettingsForm`. */
export interface IOrganizationSettingsFormProps {
  /** The organisation as read, with its `ETag`. */
  readonly organization: IReadDocument<IOrganizationAttributes>;
}
