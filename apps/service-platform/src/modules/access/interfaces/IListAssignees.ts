import type { IPageQuery } from "@fundusstack/server-sdk/http";

/**
 * A page of the direct assignees of one role or permission.
 */
export interface IListAssignees {
  /** Id of the role or permission of the path. */
  readonly targetId: string;
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
