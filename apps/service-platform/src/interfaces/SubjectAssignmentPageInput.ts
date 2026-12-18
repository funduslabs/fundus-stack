import type { IPageQuery } from "@fundusstack/server";
import type { SubjectAssignmentsInput } from "./SubjectAssignmentsInput.ts";

/**
 * One page of the direct roles or permissions of a subject, inside the
 * caller's transaction.
 */
export interface SubjectAssignmentPageInput extends SubjectAssignmentsInput {
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
