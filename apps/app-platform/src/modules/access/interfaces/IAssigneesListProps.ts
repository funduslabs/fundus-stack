import type { IAssignee, IPlatformPage } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IAssigneesTable } from "./IAssigneesTable.ts";

/** Props of `AssigneesList`. */
export interface IAssigneesListProps {
  /** The query of the assignees, page by page. */
  readonly query: UseInfiniteQueryResult<InfiniteData<IPlatformPage<IAssignee>, string | undefined>>;
  /** The assignees read so far, with their columns and menu. */
  readonly table: IAssigneesTable;
}
