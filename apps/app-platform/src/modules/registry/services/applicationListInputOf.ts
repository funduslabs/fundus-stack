import type { IApplicationFilter, ISortedListSelection } from "@fundusstack/platform-sdk";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";
import { APPLICATIONS_PAGE_SIZE } from "../constants/APPLICATIONS_PAGE_SIZE.ts";
import type { IApplicationList } from "../interfaces/IApplicationList.ts";
import type { IApplicationListInputOfArgs } from "../interfaces/IApplicationListInputOfArgs.ts";

/**
 * What the table asks the platform for: the statuses, the search from two
 * characters on, the sort and the page size.
 *
 * @param args The statuses, the settled search and the sort of the table.
 * @returns The input of `useApplications`, and whether it filters.
 */
export function applicationListInputOf({
  statuses,
  query,
  sort,
}: IApplicationListInputOfArgs): IApplicationList {
  // The platform searches from two characters on.
  const isSearching = query.length >= MIN_SEARCH_LENGTH;
  const filter: IApplicationFilter = {
    ...(statuses.length === 0 ? {} : { status: statuses }),
    ...(isSearching ? { search: query } : {}),
  };
  const input: ISortedListSelection<IApplicationFilter> = {
    filter,
    pageSize: APPLICATIONS_PAGE_SIZE,
    ...(sort === null ? {} : { sort: `${sort.direction === "desc" ? "-" : ""}${sort.columnId}` }),
  };
  return { input, isFiltered: statuses.length > 0 || isSearching };
}
