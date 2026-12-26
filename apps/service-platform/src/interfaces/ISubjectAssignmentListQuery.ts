import type { ISortField } from "@fundusstack/server-sdk/http";
import type { IListSubjectAssignmentsArgs } from "./IListSubjectAssignmentsArgs.ts";

/**
 * Assignments of one subject to read: order, cursor and size; without
 * `limit` all of them.
 */
export interface ISubjectAssignmentListQuery extends Omit<IListSubjectAssignmentsArgs, "transaction"> {
  /** Sort fields in reading order. */
  readonly sort: readonly ISortField[];
  /** Cursor values, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many rows to read at most. */
  readonly limit?: number;
}
