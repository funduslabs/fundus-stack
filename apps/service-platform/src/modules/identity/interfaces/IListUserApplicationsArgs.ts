import type { IListUserApplicationsQuery } from "./IListUserApplicationsQuery.ts";

/**
 * A `GET /organization/users/{userId}/authorized-applications` request.
 */
export interface IListUserApplicationsArgs {
  /** The user in the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: IListUserApplicationsQuery;
}
