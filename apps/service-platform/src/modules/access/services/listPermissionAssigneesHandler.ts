import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createCollectionDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAssigneeIdentifier } from "./toAssigneeIdentifier.ts";
import { listPermissionAssignees } from "./listPermissionAssignees.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListPermissionAssigneesRequest } from "../interfaces/IListPermissionAssigneesRequest.ts";

/**
 * `GET /organization/permissions/{id}/relationships/assignees`: who was
 * given the permission directly (linkage).
 *
 * @param context - The request, whose tenant is read and whose URL the page links use.
 * @param input - The validated request: the permission id, the cursor and the page size.
 * @returns The `200` answer with a page of assignees, or why it could not be read.
 */
export async function listPermissionAssigneesHandler(
  context: IRequestContext,
  input: IListPermissionAssigneesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listPermissionAssignees(context, { targetId: input.path.id, query: input.query });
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
