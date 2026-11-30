import type { ListQuery } from "../../../http/jsonApi/interfaces/ListQuery.ts";

/**
 * A page of the members of a team to list.
 */
export interface ListTeamMembersInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated query. */
  readonly query: ListQuery;
}
