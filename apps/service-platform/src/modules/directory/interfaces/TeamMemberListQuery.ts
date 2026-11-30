import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";

/**
 * One page of the members of a team to read.
 */
export interface TeamMemberListQuery extends ListRowsRequest {
  /** Id of the team. */
  readonly teamId: string;
}
