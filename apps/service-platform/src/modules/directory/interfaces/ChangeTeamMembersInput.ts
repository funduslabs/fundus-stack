import type { ToMany } from "../../../generated/interfaces/ToMany.ts";

/**
 * Members to add to or remove from a team, as the linkage document names them.
 */
export interface ChangeTeamMembersInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated linkage document. */
  readonly document: ToMany;
}
