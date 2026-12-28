import type { IListQuery } from "@fundusstack/server-sdk/http";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";

/**
 * A page of the members of a team to list.
 */
export interface IListTeamMembersArgs {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated query. */
  readonly query: IListQuery;
  /** The operations of access, which list roles and permissions. */
  readonly access: IAccessOperations;
}
