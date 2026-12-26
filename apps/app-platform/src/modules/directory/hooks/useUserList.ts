import { useUsers } from "@fundusstack/platform-sdk/react";
import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import { useDeferredValue, useState } from "react";
import { DEFAULT_USER_SORT } from "../constants/DEFAULT_USER_SORT.ts";
import type { IUserList } from "../interfaces/IUserList.ts";
import type { IUserStatus } from "../interfaces/IUserStatus.ts";
import { isSortableUserColumn } from "../services/isSortableUserColumn.ts";
import { isUserStatus } from "../services/isUserStatus.ts";
import { userListInputOf } from "../services/userListInputOf.ts";

/**
 * The users of the organization as the viewer searches, filters and sorts
 * them; the platform searches and sorts, one page at a time.
 *
 * @returns The list and what changes it.
 */
export function useUserList(): IUserList {
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState<readonly IUserStatus[]>([]);
  const [sort, setSort] = useState<IDataTableSort | null>(DEFAULT_USER_SORT);
  const deferredSearch = useDeferredValue(search.trim());
  const users = useUsers(userListInputOf({ search: deferredSearch, statuses, sort }));
  return {
    search,
    handleSearchChange: (event) => setSearch(event.target.value),
    statuses,
    handleStatusesChange: (values) => setStatuses(values.filter(isUserStatus)),
    sort,
    handleSortChange: (next) => setSort(next !== null && !isSortableUserColumn(next.columnId) ? sort : next),
    users,
    rows: users.data?.pages.flatMap((page) => page.items) ?? [],
  };
}
