import type { IAssignee, IPlatformPage } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/** Props of `AssigneesList`. */
export interface IAssigneesListProps {
  /** The query of the assignees, page by page. */
  readonly query: UseInfiniteQueryResult<InfiniteData<IPlatformPage<IAssignee>, string | undefined>>;
  /** The assignees read so far. */
  readonly assignees: readonly IAssignee[];
  /** The columns of the table. */
  readonly columns: readonly IDataTableColumn<IAssignee>[];
}
