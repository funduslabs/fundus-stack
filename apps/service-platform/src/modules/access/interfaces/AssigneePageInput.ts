import type { PageQuery } from "../../../http/jsonApi/interfaces/PageQuery.ts";
import type { TargetAssignmentsInput } from "./TargetAssignmentsInput.ts";
import type { TransactionInput } from "./TransactionInput.ts";

/**
 * One page of the direct assignees of a role or permission, inside the
 * caller's transaction.
 */
export interface AssigneePageInput extends TargetAssignmentsInput, TransactionInput {
  /** The validated query (`page[…]`). */
  readonly query: PageQuery;
}
