import { type IResult, ok } from "@fundusstack/core";
import { createCollectionDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toAssigneeIdentifier } from "./toAssigneeIdentifier.ts";
import { listPermissionAssignees } from "./listPermissionAssignees.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListPermissionAssigneesRequest } from "../interfaces/ListPermissionAssigneesRequest.ts";

/**
 * `GET /organization/permissions/{id}/relationships/assignees`: who was
 * given the permission directly (linkage).
 */
export async function listPermissionAssigneesHandler(
  context: RequestContext,
  input: ListPermissionAssigneesRequest,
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
