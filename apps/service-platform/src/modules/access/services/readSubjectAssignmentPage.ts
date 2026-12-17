import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import { assignedSortValueOf } from "../mappers/assignedSortValueOf.ts";
import type { SubjectAssignmentPageInput } from "../interfaces/SubjectAssignmentPageInput.ts";
import { listSubjectAssignmentPageRows } from "../repositories/listSubjectAssignmentPageRows.ts";

/**
 * Reads one page of the roles or permissions given directly to a subject,
 * in the order of their id; the caller has checked that it may see them.
 */
export async function readSubjectAssignmentPage(
  _context: RequestContext,
  input: SubjectAssignmentPageInput,
): Promise<ListPage<Assignment>> {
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
