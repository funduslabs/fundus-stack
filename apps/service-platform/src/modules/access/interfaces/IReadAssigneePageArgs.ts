import type { IPageQuery } from "@fundusstack/server-sdk/http";
import type { IDeleteTargetAssignmentRowsArgs } from "../../../interfaces/IDeleteTargetAssignmentRowsArgs.ts";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";

/**
 * One page of the direct assignees of a role or permission, inside the
 * caller's transaction.
 */
export interface IReadAssigneePageArgs extends IDeleteTargetAssignmentRowsArgs, ITransaction {
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
