import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IReadAssigneePageArgs } from "../interfaces/IReadAssigneePageArgs.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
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
  _context: IRequestContext,
  input: IReadAssigneePageArgs,
): Promise<IResult<IListPage<IAssignment>, IRequestError>> {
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
