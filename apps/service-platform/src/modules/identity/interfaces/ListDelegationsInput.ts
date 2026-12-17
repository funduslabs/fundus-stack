import type { ListDelegationsQuery } from "./ListDelegationsQuery.ts";

/**
 * A page of a user's delegations to list.
 */
export interface ListDelegationsInput {
  /** The user who delegated: the caller. */
  readonly userId: string;
  /** The validated query. */
  readonly query: ListDelegationsQuery;
}
