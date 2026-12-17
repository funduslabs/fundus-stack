import type { IEditableResource } from "../../../interfaces/IEditableResource.ts";
import type { IRoleAttributes } from "./IRoleAttributes.ts";

/** Props of a part of a role's page: the role as read. */
export interface IRoleProps {
  /** The role and its `ETag`. */
  readonly role: IEditableResource<IRoleAttributes>;
}
