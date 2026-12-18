import type { ListUserApplicationsQuery } from "./ListUserApplicationsQuery.ts";

/**
 * A `GET /organization/users/{userId}/authorized-applications` request.
 */
export interface ListUserApplicationsInput {
  /** The user in the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: ListUserApplicationsQuery;
}
