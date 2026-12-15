import type { ListRowsRequest } from "@fundusstack/server";

/**
 * One page of the members of a team to read.
 */
export interface TeamMemberListQuery extends ListRowsRequest {
  /** Id of the team. */
  readonly teamId: string;
}
