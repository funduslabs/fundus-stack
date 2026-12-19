import type { IListDelegationsQuery } from "./IListDelegationsQuery.ts";

/**
 * A page of a user's delegations to list.
 */
export interface IListDelegationsArgs {
  /** The user who delegated: the caller. */
  readonly userId: string;
  /** The validated query. */
  readonly query: IListDelegationsQuery;
}
