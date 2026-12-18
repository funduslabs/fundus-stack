import type { IListRowsRequest } from "@fundusstack/server";

/**
 * One page of the members of a team to read.
 */
export interface TeamMemberListQuery extends IListRowsRequest {
  /** Id of the team. */
  readonly teamId: string;
}
