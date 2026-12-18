import type { IResult } from "@fundusstack/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AssigneePageInput } from "../interfaces/AssigneePageInput.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import { assigneeSortValueOf } from "./assigneeSortValueOf.ts";
import { listTargetAssignmentRows } from "../../../repositories/listTargetAssignmentRows.ts";

/**
 * Reads one page of the direct assignees of a role or permission, in the
 * order of their kind and id.
 *
 * @param _context - The request.
 * @param input - The role or permission, the query and the transaction.
 * @returns The page, or the `400` of invalid page parameters.
 */
export async function readAssigneePage(
  _context: RequestContext,
  input: AssigneePageInput,
): Promise<IResult<IListPage<Assignment>, IRequestError>> {
  return readListPage({
    query: input.query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: (request) =>
      listTargetAssignmentRows(input.transaction, { kind: input.kind, targetId: input.targetId, ...request }),
    valueOf: assigneeSortValueOf,
  });
}
