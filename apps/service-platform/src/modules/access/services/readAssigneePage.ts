import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AssigneePageInput } from "../interfaces/AssigneePageInput.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import { assigneeSortValueOf } from "../mappers/assigneeSortValueOf.ts";
import { listTargetAssignmentRows } from "../repositories/listTargetAssignmentRows.ts";

/**
 * Reads one page of the direct assignees of a role or permission, in the
 * order of their kind and id.
 */
export async function readAssigneePage(
  _context: RequestContext,
  input: AssigneePageInput,
): Promise<ListPage<Assignment>> {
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
