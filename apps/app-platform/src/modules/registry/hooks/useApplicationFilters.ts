import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import { useState } from "react";
import { useDebounced } from "../../../hooks/useDebounced.ts";
import { applicationListInputOf } from "../services/applicationListInputOf.ts";
import { DEFAULT_APPLICATION_SORT } from "../constants/DEFAULT_APPLICATION_SORT.ts";
import type { IApplicationFilters } from "../interfaces/IApplicationFilters.ts";
import type { IApplicationStatus } from "../interfaces/IApplicationStatus.ts";
import { SEARCH_DELAY_MS } from "../constants/SEARCH_DELAY_MS.ts";
import { sortableApplicationSortOf } from "../services/sortableApplicationSortOf.ts";
import { useRequestedSearch } from "./useRequestedSearch.ts";

/**
 * The status filter, the search and the sort of the applications, and what
 * the table asks the platform for with them; `?search=` of the command menu
 * sets the search.
 *
 * @returns The filters and what changes them.
 */
export function useApplicationFilters(): IApplicationFilters {
  const [statuses, setStatuses] = useState<readonly IApplicationStatus[]>([]);
  const [search, setSearch] = useState("");
  useRequestedSearch(setSearch);
  const query = useDebounced(search.trim(), SEARCH_DELAY_MS);
  const [sort, setSort] = useState<IDataTableSort | null>(DEFAULT_APPLICATION_SORT);
  return {
    statuses,
    setStatuses,
    search,
    setSearch,
    sort,
    setSort: (next) => setSort(sortableApplicationSortOf(next)),
    list: applicationListInputOf({ statuses, query, sort }),
  };
}
