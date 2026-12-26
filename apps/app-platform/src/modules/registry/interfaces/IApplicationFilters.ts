import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import type { IApplicationList } from "./IApplicationList.ts";
import type { IApplicationStatus } from "./IApplicationStatus.ts";

/** The status filter, the search and the sort of the applications. */
export interface IApplicationFilters {
  /** The statuses the list is filtered by; none for all. */
  readonly statuses: readonly IApplicationStatus[];
  /** Changes the statuses. */
  readonly setStatuses: (statuses: readonly IApplicationStatus[]) => void;
  /** What the user typed into the search. */
  readonly search: string;
  /** Changes the search. */
  readonly setSearch: (search: string) => void;
  /** The sort of the table; `null` for none. */
  readonly sort: IDataTableSort | null;
  /** Changes the sort; a column the platform cannot sort by sorts nothing. */
  readonly setSort: (sort: IDataTableSort | null) => void;
  /** What the table asks the platform for. */
  readonly list: IApplicationList;
}
