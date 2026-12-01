import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssigneeIdentifier } from "../mappers/toAssigneeIdentifier.ts";
import { listRoleAssignees } from "../services/listRoleAssignees.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListRoleAssigneesRequest } from "../interfaces/ListRoleAssigneesRequest.ts";

/**
 * `GET /organization/roles/{id}/relationships/assignees`: who holds the
 * role directly (linkage).
 */
export async function listRoleAssigneesHandler(
  context: RequestContext,
  input: ListRoleAssigneesRequest,
): Promise<OperationResult> {
  const page = await listRoleAssignees(context, { targetId: input.path.id, query: input.query });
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
