import type { ListUserSessionsQueryParameters } from "../../../generated/interfaces/ListUserSessionsQueryParameters.ts";

/**
 * A page of a user's sessions to list.
 */
export interface ListUserSessionsInput {
  /** Id of the user of the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: ListUserSessionsQueryParameters;
}
