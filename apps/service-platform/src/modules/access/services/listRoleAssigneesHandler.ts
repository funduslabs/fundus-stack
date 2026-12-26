import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createCollectionDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAssigneeIdentifier } from "./toAssigneeIdentifier.ts";
import { listRoleAssignees } from "./listRoleAssignees.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListRoleAssigneesRequest } from "../interfaces/IListRoleAssigneesRequest.ts";

/**
 * `GET /organization/roles/{id}/relationships/assignees`: who holds the
 * role directly (linkage).
 *
 * @param context - The request, whose tenant holds the role and whose URL the page links use.
 * @param input - The validated request: the role id, the cursor and the page size.
 * @returns The `200` answer with a page of assignees, or why it could not be read.
 */
export async function listRoleAssigneesHandler(
  context: IRequestContext,
  input: IListRoleAssigneesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listRoleAssignees(context, { targetId: input.path.id, query: input.query });
  if (!listed.isOk) return listed;
  const page = listed.value;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((assignment) => toAssigneeIdentifier(assignment)),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
