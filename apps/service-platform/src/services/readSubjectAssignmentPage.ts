import type { IResult } from "@fundusstack/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import { assignedSortValueOf } from "./assignedSortValueOf.ts";
import type { SubjectAssignmentPageInput } from "../interfaces/SubjectAssignmentPageInput.ts";
import { listSubjectAssignmentPageRows } from "../repositories/listSubjectAssignmentPageRows.ts";

/**
 * Reads one page of the roles or permissions given directly to a subject,
 * in the order of their id; the caller has checked that it may see them.
 *
 * @param _context - The context of the request.
 * @param input - The transaction, the subject, the kind and the query.
 * @returns The page, or the `400` of an invalid page parameter.
 */
export async function readSubjectAssignmentPage(
  _context: RequestContext,
  input: SubjectAssignmentPageInput,
): Promise<IResult<IListPage<Assignment>, IRequestError>> {
  return readListPage({
    query: input.query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: (request) =>
      listSubjectAssignmentPageRows(input.transaction, {
        subject: input.subject,
        kind: input.kind,
        ...request,
      }),
    valueOf: assignedSortValueOf,
  });
}
