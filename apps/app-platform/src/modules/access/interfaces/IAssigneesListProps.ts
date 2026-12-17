import type { Assignee, PlatformPage } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/** Props of `AssigneesList`. */
export interface IAssigneesListProps {
  /** The query of the assignees, page by page. */
  readonly query: UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>>;
  /** The assignees read so far. */
  readonly assignees: readonly Assignee[];
  /** The columns of the table. */
  readonly columns: readonly IDataTableColumn<Assignee>[];
}
