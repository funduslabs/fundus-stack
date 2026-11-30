import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { toAssigneeIdentifier } from "../mappers/toAssigneeIdentifier.ts";
import { listPermissionAssignees } from "../services/listPermissionAssignees.ts";

/**
 * `GET /organization/permissions/{id}/relationships/assignees`: who was
 * given the permission directly (linkage).
 */
export const listPermissionAssigneesHandler: OperationHandler<"listPermissionAssignees"> = async (
  context,
  input,
) => {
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
};
