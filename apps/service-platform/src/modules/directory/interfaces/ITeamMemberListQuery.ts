import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the members of a team to read.
 */
export interface ITeamMemberListQuery extends IListRowsRequest {
  /** Id of the team. */
  readonly teamId: string;
}
