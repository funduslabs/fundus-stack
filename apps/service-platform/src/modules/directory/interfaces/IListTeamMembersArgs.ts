import type { IListQuery } from "@fundusstack/server-sdk/http";

/**
 * A page of the members of a team to list.
 */
export interface IListTeamMembersArgs {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated query. */
  readonly query: IListQuery;
}
