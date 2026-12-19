import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IRemoveTeamMembersArgs } from "./IRemoveTeamMembersArgs.ts";

/**
 * Members to add to a team.
 */
export interface IAddTeamMembersArgs extends IRemoveTeamMembersArgs {
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
