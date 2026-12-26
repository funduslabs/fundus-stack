import type { ISortField } from "@fundusstack/server-sdk/http";
import type { IDeleteTargetAssignmentRowsArgs } from "./IDeleteTargetAssignmentRowsArgs.ts";

/**
 * Assignees of one role or permission to read: order, cursor and size;
 * without `limit` all of them.
 */
export interface ITargetAssignmentListQuery extends IDeleteTargetAssignmentRowsArgs {
  /** Sort fields in reading order. */
  readonly sort: readonly ISortField[];
  /** Cursor values, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many rows to read at most. */
  readonly limit?: number;
}
