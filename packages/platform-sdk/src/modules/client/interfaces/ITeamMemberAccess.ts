import type { ITeamMemberRole } from "./ITeamMemberRole.ts";

/** What a member of a team is given: directly, by its teams and by the teams above them; without the built-in `member`. */
export interface ITeamMemberAccess {
  /** The roles, each once. */
  readonly roles: readonly ITeamMemberRole[];
  /** Ids of the permissions given without a role. */
  readonly permissionIds: readonly string[];
}
