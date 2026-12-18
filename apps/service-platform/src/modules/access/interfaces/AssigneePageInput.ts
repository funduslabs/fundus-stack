import type { IPageQuery } from "@fundusstack/server";
import type { TargetAssignmentsInput } from "../../../interfaces/TargetAssignmentsInput.ts";
import type { TransactionInput } from "../../../interfaces/TransactionInput.ts";

/**
 * One page of the direct assignees of a role or permission, inside the
 * caller's transaction.
 */
export interface AssigneePageInput extends TargetAssignmentsInput, TransactionInput {
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
