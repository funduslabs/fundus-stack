import type { ISortField } from "@fundusstack/server";
import type { SubjectAssignmentsInput } from "./SubjectAssignmentsInput.ts";

/**
 * Assignments of one subject to read: order, cursor and size; without
 * `limit` all of them.
 */
export interface SubjectAssignmentListQuery extends Omit<SubjectAssignmentsInput, "transaction"> {
  /** Sort fields in reading order. */
  readonly sort: readonly ISortField[];
  /** Cursor values, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many rows to read at most. */
  readonly limit?: number;
}
