import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { ChangeTeamMembersInput } from "./ChangeTeamMembersInput.ts";

/**
 * Members to add to a team.
 */
export interface AddTeamMembersInput extends ChangeTeamMembersInput {
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
