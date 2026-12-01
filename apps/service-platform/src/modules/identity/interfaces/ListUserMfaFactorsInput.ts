import type { ListUserMfaFactorsQuery } from "./ListUserMfaFactorsQuery.ts";

/**
 * A page of a user's authenticator apps to list.
 */
export interface ListUserMfaFactorsInput {
  /** Id of the user of the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: ListUserMfaFactorsQuery;
}
