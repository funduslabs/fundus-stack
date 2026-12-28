import type { ITeamMembersChange } from "./ITeamMembersChange.ts";

/** Users and service accounts that move from one team to another. */
export interface IMoveTeamMembersInput extends ITeamMembersChange {
  /** The id of the team they move to. */
  readonly targetId: string;
}
