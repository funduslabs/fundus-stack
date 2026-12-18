import type { ISortedListSelection, IUserFilter } from "@fundusstack/platform-sdk";
import type { IUserListInputOfArgs } from "../interfaces/IUserListInputOfArgs.ts";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";

/**
 * The read of the users for a search, a status filter and an order.
 *
 * @param args The search, the statuses and the order.
 * @returns The input of `useUsers`.
 */
export function userListInputOf({
  search,
  statuses,
  sort,
}: IUserListInputOfArgs): ISortedListSelection<IUserFilter> {
  return {
    filter: {
      ...(search.length >= MIN_SEARCH_LENGTH ? { search } : {}),
      ...(statuses.length === 0 ? {} : { status: statuses }),
    },
    ...(sort === null ? {} : { sort: `${sort.direction === "desc" ? "-" : ""}${sort.columnId}` }),
  };
}
