import type { SortField } from "../../../http/jsonApi/interfaces/SortField.ts";
import type { TargetAssignmentsInput } from "./TargetAssignmentsInput.ts";

/**
 * Assignees of one role or permission to read: order, cursor and size;
 * without `limit` all of them.
 */
export interface TargetAssignmentListQuery extends TargetAssignmentsInput {
  /** Sort fields in reading order. */
  readonly sort: readonly SortField[];
  /** Cursor values, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many rows to read at most. */
  readonly limit?: number;
}
