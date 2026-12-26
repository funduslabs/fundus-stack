import type { IPageQuery } from "@fundusstack/server-sdk/http";
import type { IListSubjectAssignmentsArgs } from "./IListSubjectAssignmentsArgs.ts";

/**
 * One page of the direct roles or permissions of a subject, inside the
 * caller's transaction.
 */
export interface IReadSubjectAssignmentPageArgs extends IListSubjectAssignmentsArgs {
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
