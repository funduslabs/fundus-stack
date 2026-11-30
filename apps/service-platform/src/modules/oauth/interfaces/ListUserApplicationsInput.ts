import type { ListUserApplicationsQueryParameters } from "../../../generated/interfaces/ListUserApplicationsQueryParameters.ts";

/**
 * A `GET /organization/users/{id}/applications` request.
 */
export interface ListUserApplicationsInput {
  /** The user in the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: ListUserApplicationsQueryParameters;
}
