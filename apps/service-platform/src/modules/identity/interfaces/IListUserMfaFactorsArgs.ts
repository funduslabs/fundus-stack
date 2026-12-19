import type { IListUserMfaFactorsQuery } from "./IListUserMfaFactorsQuery.ts";

/**
 * A page of a user's authenticator apps to list.
 */
export interface IListUserMfaFactorsArgs {
  /** Id of the user of the path. */
  readonly userId: string;
  /** The validated query. */
  readonly query: IListUserMfaFactorsQuery;
}
