import type { IListQuery } from "@fundusstack/server";

/**
 * A page of the members of a team to list.
 */
export interface ListTeamMembersInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated query. */
  readonly query: IListQuery;
}
