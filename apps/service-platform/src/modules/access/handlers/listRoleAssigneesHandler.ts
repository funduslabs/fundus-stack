import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { toAssigneeIdentifier } from "../mappers/toAssigneeIdentifier.ts";
import { listRoleAssignees } from "../services/listRoleAssignees.ts";

/**
 * `GET /organization/roles/{id}/relationships/assignees`: who holds the
 * role directly (linkage).
 */
export const listRoleAssigneesHandler: OperationHandler<"listRoleAssignees"> = async (context, input) => {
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
};
