import type { PageQuery } from "../../../http/jsonApi/interfaces/PageQuery.ts";

/**
 * A page of the direct assignees of one role or permission.
 */
export interface ListAssigneesInput {
  /** Id of the role or permission of the path. */
  readonly targetId: string;
  /** The validated query (`page[…]`). */
  readonly query: PageQuery;
}
