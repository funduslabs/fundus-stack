import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssigneeIdentifier } from "../mappers/toAssigneeIdentifier.ts";
import { listPermissionAssignees } from "../services/listPermissionAssignees.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListPermissionAssigneesRequest } from "../interfaces/ListPermissionAssigneesRequest.ts";

/**
 * `GET /organization/permissions/{id}/relationships/assignees`: who was
 * given the permission directly (linkage).
 */
export async function listPermissionAssigneesHandler(
  context: RequestContext,
  input: ListPermissionAssigneesRequest,
): Promise<OperationResult> {
  const page = await listPermissionAssignees(context, { targetId: input.path.id, query: input.query });
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((assignment) => toAssigneeIdentifier(assignment)),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
