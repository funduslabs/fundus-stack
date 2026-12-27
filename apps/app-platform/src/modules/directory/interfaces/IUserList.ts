import type { IUser } from "@fundusstack/platform-sdk";
import type { IPlatformPage } from "@fundusstack/platform-sdk";
import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ChangeEvent } from "react";
import type { IUserStatus } from "./IUserStatus.ts";

/** The list of users as the viewer searches, filters and sorts it. */
export interface IUserList {
  /** The search as typed. */
  readonly search: string;
  /** Takes the search from its field. */
  readonly handleSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** The statuses shown; none for every status. */
  readonly statuses: readonly IUserStatus[];
  /** Takes the statuses picked in the filter. */
  readonly handleStatusesChange: (values: readonly string[]) => void;
  /** The order, or `null` for the platform's own. */
  readonly sort: IDataTableSort | null;
  /** Takes a new order; a column the platform cannot sort by keeps the old one. */
  readonly handleSortChange: (next: IDataTableSort | null) => void;
  /** The query of the users, page by page. */
  readonly users: UseInfiniteQueryResult<InfiniteData<IPlatformPage<IUser>, string | undefined>>;
  /** The users of every page read so far. */
  readonly rows: readonly IUser[];
}
