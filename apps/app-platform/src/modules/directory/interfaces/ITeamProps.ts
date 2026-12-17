import type { IEditableResource } from "../../../interfaces/IEditableResource.ts";
import type { ITeamAttributes } from "./ITeamAttributes.ts";

/** Props of the parts of a team's page that show the team. */
export interface ITeamProps {
  /** The team as read, with its `ETag`. */
  readonly team: IEditableResource<ITeamAttributes>;
}
